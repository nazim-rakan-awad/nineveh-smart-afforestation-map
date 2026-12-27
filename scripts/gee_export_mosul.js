/**
 * Nineveh Smart Afforestation Map — Google Earth Engine Export Script
 * Project: The Earth Prize (Al-Sharqiya Preparatory School, Mosul, Iraq)
 *
 * Extracts a 750m x 750m grid (EPSG:32638) over Mosul [43.05, 36.26, 43.26, 36.44]
 * for Summer 2026 (2026-06-01 to 2026-08-31):
 *   - Sentinel-2 SR Harmonized median NDVI (53 scenes)
 *   - Landsat 8/9 Collection 2 Level-2 median Land Surface Temperature °C (12 scenes)
 *   - ESA WorldCover v200 (10m) land cover fractions: water, bare, grass, built, tree
 *   - WorldPop 2020 (pop_sum) — exported empty in our region/scale, so built_frac
 *     is used downstream in Python as the Urban_Exposure proxy.
 */

var START_DATE = '2026-06-01';
var END_DATE = '2026-08-31';
var GRID_SIZE_M = 750;
var CRS_UTM = 'EPSG:32638'; // UTM Zone 38N (Mosul, Iraq)

// Area of Interest: Greater Mosul
var aoi = ee.Geometry.Rectangle([43.05, 36.26, 43.26, 36.44]);
Map.centerObject(aoi, 12);

// 1. Sentinel-2 SR Harmonized — Cloud-masked Summer NDVI
function maskS2Clouds(image) {
  var qa = image.select('QA60');
  var cloudBitMask = 1 << 10;
  var cirrusBitMask = 1 << 11;
  var mask = qa.bitwiseAnd(cloudBitMask).eq(0)
    .and(qa.bitwiseAnd(cirrusBitMask).eq(0));
  return image.updateMask(mask).divide(10000);
}

var s2 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
  .filterBounds(aoi)
  .filterDate(START_DATE, END_DATE)
  .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20))
  .map(maskS2Clouds);

print('Sentinel-2 scenes:', s2.size());

var ndvi = s2.median().normalizedDifference(['B8', 'B4']).rename('ndvi');

// 2. Landsat 8/9 C2 L2 — Summer Land Surface Temperature (°C)
function prepLandsatLST(image) {
  var qa = image.select('QA_PIXEL');
  var cloud = qa.bitwiseAnd(1 << 3).eq(0)
    .and(qa.bitwiseAnd(1 << 4).eq(0));
  var lstK = image.select('ST_B10').multiply(0.00341802).add(149.0);
  var lstC = lstK.subtract(273.15).rename('lst_c');
  return lstC.updateMask(cloud);
}

var l8 = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2')
  .filterBounds(aoi)
  .filterDate(START_DATE, END_DATE);
var l9 = ee.ImageCollection('LANDSAT/LC09/C02/T1_L2')
  .filterBounds(aoi)
  .filterDate(START_DATE, END_DATE);

var landsat = l8.merge(l9)
  .filter(ee.Filter.lt('CLOUD_COVER', 20))
  .map(prepLandsatLST);

print('Landsat 8/9 scenes:', landsat.size());

var lstC = landsat.median().rename('lst_c');

// 3. ESA WorldCover v200 (10m) — Land Cover Fractions
var wc = ee.ImageCollection('ESA/WorldCover/v200').first().clip(aoi);
var waterFrac = wc.eq(80).rename('water_frac');
var bareFrac = wc.eq(60).rename('bare_frac');
var grassFrac = wc.eq(30).rename('grass_frac');
var builtFrac = wc.eq(50).rename('built_frac');
var treeFrac = wc.eq(10).rename('tree_frac');

// 4. Optional WorldPop population sum (empty in some exports; fallback handled in Python)
var pop = ee.ImageCollection('WorldPop/GP/100m/pop')
  .filter(ee.Filter.eq('country', 'IRQ'))
  .sort('system:time_start', false)
  .first()
  .rename('pop_sum');

// Combine mean bands & sum band
var meanStack = ee.Image.cat([ndvi, lstC, waterFrac, bareFrac, grassFrac, builtFrac, treeFrac]);

// 5. Generate 750m x 750m grid in EPSG:32638
var grid = aoi.coveringGrid(ee.Projection(CRS_UTM).atScale(GRID_SIZE_M));
print('Total grid cells:', grid.size());

var withMeans = meanStack.reduceRegions({
  collection: grid,
  reducer: ee.Reducer.mean(),
  scale: 30,
  tileScale: 4,
});

var withAll = withMeans.map(function (feat) {
  var geom = feat.geometry().transform('EPSG:4326', 1);
  var centroid = geom.centroid(1).coordinates();
  var coords = ee.List(geom.bounds(1).coordinates().get(0));
  var p0 = ee.List(coords.get(0));
  var p2 = ee.List(coords.get(2));
  var popVal = pop.reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: geom,
    scale: 100,
    maxPixels: 1e6,
  }).get('pop_sum');
  return feat.set({
    lng: centroid.get(0),
    lat: centroid.get(1),
    min_lng: p0.get(0),
    min_lat: p0.get(1),
    max_lng: p2.get(0),
    max_lat: p2.get(1),
    pop_sum: popVal,
  });
});

// 6. Export CSV to Google Drive
Export.table.toDrive({
  collection: withAll,
  description: 'mosul_satellite_grid_750m_2026',
  fileFormat: 'CSV',
  selectors: [
    'system:index',
    'lat', 'lng',
    'min_lng', 'min_lat', 'max_lng', 'max_lat',
    'ndvi', 'lst_c', 'pop_sum',
    'water_frac', 'bare_frac', 'grass_frac', 'built_frac', 'tree_frac',
  ],
});

Map.addLayer(ndvi.clip(aoi), { min: 0, max: 0.5, palette: ['#8c510a', '#f6e8c3', '#1b7837'] }, 'NDVI Summer 2026');
Map.addLayer(lstC.clip(aoi), { min: 40, max: 57, palette: ['#2c7bb6', '#ffffbf', '#d7191c'] }, 'LST (°C) Summer 2026');
Map.addLayer(grid.style({ color: '#0f172a', fillColor: '00000000', width: 0.5 }), {}, '750m Grid');
