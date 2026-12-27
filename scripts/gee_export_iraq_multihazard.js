/**
 * Iraq Multi-Hazard Smart Afforestation — Google Earth Engine Export Script
 * Project: Nineveh Smart Afforestation Map (The Earth Prize)
 * School: Al-Sharqiya Preparatory School, Mosul, Iraq
 *
 * Expands the original Mosul 750m script into a reproducible national pipeline
 * measuring FOUR interconnected Iraqi environmental challenges from free data:
 *   1. Urban Heat Islands (UHI)       -> Landsat 8/9 C2 L2 median LST (°C)
 *   2. Dust Storms & Desertification  -> ESA WorldCover bare_frac + S5P AER_AI
 *   3. Air Pollution (Traffic/Gen.)   -> Sentinel-5P TROPOMI NO2 (umol/m2)
 *   4. Water Scarcity & Drought       -> Sentinel-2 NDWI + water_frac + proximity
 * Plus:
 *   - Sentinel-2 SR Harmonized NDVI (vegetation health)
 *   - WorldPop 100m Iraq (pop_sum) — FIXED output band name using .setOutputs()
 *   - ESA WorldCover v200 (10m) fractions: water, bare, grass, crop, built, tree
 *
 * Included Regions (each lightweight & fast on GEE Community Tier):
 *   - mosul   : Greater Mosul (750m grid, ~722 cells)
 *   - nineveh : Nineveh Governorate regional overview (5000m grid, ~1,850 cells)
 *   - baghdad : Greater Baghdad (1250m grid, ~860 cells)
 *   - basra   : Greater Basra (1250m grid, ~670 cells)
 *   - erbil   : Greater Erbil (1000m grid, ~700 cells)
 *
 * HOW TO RUN IN GOOGLE EARTH ENGINE:
 *   1. Paste this entire file into https://code.earthengine.google.com/
 *   2. Click "Run".
 *   3. Open the "Tasks" tab on the right and click "RUN" on each queued task
 *      (or set EXPORT_REGIONS to only the region(s) you want first).
 *   4. Download the finished CSV files from Google Drive folder "EarthEngine"
 *      and place them into `public/data/`.
 */

var START_DATE = '2026-06-01';
var END_DATE = '2026-08-31';
var DRIVE_FOLDER = 'EarthEngine';
var CRS_UTM = 'EPSG:32638'; // UTM Zone 38N (covers Mosul, Nineveh, Erbil, Baghdad, Basra)

// Choose which regions to queue for export:
var EXPORT_REGIONS = ['mosul', 'nineveh', 'baghdad', 'basra'];
// Optional: add 'erbil' above if you also want Erbil comparison.

// Which region to preview visually on the Code Editor map:
var PREVIEW_REGION = 'mosul';

// Region definitions: [minLng, minLat, maxLng, maxLat]
var REGIONS = {
  mosul: {
    label: 'Mosul',
    bbox: [43.05, 36.26, 43.26, 36.44],
    gridSizeM: 750,
    opticalScale: 30,
    zoom: 12,
    description: 'mosul_multihazard_750m_2026',
  },
  nineveh: {
    label: 'Nineveh Governorate',
    bbox: [41.45, 35.45, 44.15, 36.95],
    gridSizeM: 5000,
    opticalScale: 60, // keeps regional export fast & under memory limits
    zoom: 8,
    description: 'nineveh_multihazard_5km_2026',
  },
  baghdad: {
    label: 'Baghdad',
    bbox: [44.18, 33.15, 44.58, 33.48],
    gridSizeM: 1250,
    opticalScale: 30,
    zoom: 11,
    description: 'baghdad_multihazard_1250m_2026',
  },
  basra: {
    label: 'Basra',
    bbox: [47.65, 30.38, 48.02, 30.65],
    gridSizeM: 1250,
    opticalScale: 30,
    zoom: 11,
    description: 'basra_multihazard_1250m_2026',
  },
  erbil: {
    label: 'Erbil',
    bbox: [43.88, 36.08, 44.18, 36.32],
    gridSizeM: 1000,
    opticalScale: 30,
    zoom: 11,
    description: 'erbil_multihazard_1km_2026',
  },
};

// Cloud mask helper for Sentinel-2 SR Harmonized
function maskS2Clouds(image) {
  var qa = image.select('QA60');
  var cloudBitMask = 1 << 10;
  var cirrusBitMask = 1 << 11;
  var mask = qa.bitwiseAnd(cloudBitMask).eq(0)
    .and(qa.bitwiseAnd(cirrusBitMask).eq(0));
  return image.updateMask(mask).divide(10000);
}

// Land Surface Temperature (°C) helper for Landsat 8/9 C2 L2
function prepLandsatLST(image) {
  var qa = image.select('QA_PIXEL');
  var cloud = qa.bitwiseAnd(1 << 3).eq(0)
    .and(qa.bitwiseAnd(1 << 4).eq(0));
  var lstK = image.select('ST_B10').multiply(0.00341802).add(149.0);
  var lstC = lstK.subtract(273.15).rename('lst_c');
  return lstC.updateMask(cloud);
}

// Shared WorldPop 100m Iraq layer (latest available year)
var worldPop = ee.ImageCollection('WorldPop/GP/100m/pop')
  .filter(ee.Filter.eq('country', 'IRQ'))
  .sort('system:time_start', false)
  .first()
  .select('population')
  .rename('pop_sum');

// Shared ESA WorldCover v200 (10m) base image
var worldCover = ee.ImageCollection('ESA/WorldCover/v200').first();

// Builds all multi-hazard layers and returns a FeatureCollection ready for CSV export
function buildRegionDataset(key) {
  var cfg = REGIONS[key];
  var aoi = ee.Geometry.Rectangle(cfg.bbox);

  // 1. Sentinel-2 SR Harmonized — NDVI & NDWI
  var s2 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED')
    .filterBounds(aoi)
    .filterDate(START_DATE, END_DATE)
    .filter(ee.Filter.lt('CLOUDY_PIXEL_PERCENTAGE', 20))
    .map(maskS2Clouds);

  var s2Median = s2.median();
  var ndvi = s2Median.normalizedDifference(['B8', 'B4']).rename('ndvi');
  var ndwi = s2Median.normalizedDifference(['B3', 'B8']).rename('ndwi');

  // 2. Landsat 8/9 Collection 2 Level-2 — Summer LST (°C)
  var l8 = ee.ImageCollection('LANDSAT/LC08/C02/T1_L2')
    .filterBounds(aoi)
    .filterDate(START_DATE, END_DATE);
  var l9 = ee.ImageCollection('LANDSAT/LC09/C02/T1_L2')
    .filterBounds(aoi)
    .filterDate(START_DATE, END_DATE);

  var landsat = l8.merge(l9)
    .filter(ee.Filter.lt('CLOUD_COVER', 20))
    .map(prepLandsatLST);

  var lstC = landsat.median().rename('lst_c');

  // 3. ESA WorldCover v200 (10m) — Land Cover Fractions
  var wc = worldCover.clip(aoi);
  var waterFrac = wc.eq(80).rename('water_frac');
  var bareFrac = wc.eq(60).rename('bare_frac');
  var cropFrac = wc.eq(40).rename('crop_frac');
  var grassFrac = wc.eq(30).rename('grass_frac');
  var builtFrac = wc.eq(50).rename('built_frac');
  var treeFrac = wc.eq(10).rename('tree_frac');

  // 4. Sentinel-5P TROPOMI — Air Pollution (NO2) & Dust/Aerosol Index (AER_AI)
  var no2Col = ee.ImageCollection('COPERNICUS/S5P/OFFL/L3_NO2')
    .filterBounds(aoi)
    .filterDate(START_DATE, END_DATE)
    .select('tropospheric_NO2_column_number_density');

  // Convert mol/m^2 to umol/m^2 for readable reporting
  var no2 = no2Col.median()
    .multiply(1e6)
    .rename('no2_umol_m2');

  var aerCol = ee.ImageCollection('COPERNICUS/S5P/OFFL/L3_AER_AI')
    .filterBounds(aoi)
    .filterDate(START_DATE, END_DATE)
    .select('absorbing_aerosol_index');

  var aerAi = aerCol.median().rename('aer_ai');

  // 5. Generate grid in UTM Zone 38N
  var grid = aoi.coveringGrid(ee.Projection(CRS_UTM).atScale(cfg.gridSizeM));

  // Reduce optical + thermal + land cover means
  var opticalStack = ee.Image.cat([
    ndvi,
    ndwi,
    lstC,
    waterFrac,
    bareFrac,
    cropFrac,
    grassFrac,
    builtFrac,
    treeFrac,
  ]);

  var withOptical = opticalStack.reduceRegions({
    collection: grid,
    reducer: ee.Reducer.mean(),
    scale: cfg.opticalScale,
    tileScale: 4,
  });

  // Reduce Sentinel-5P coarse bands separately (fast & accurate)
  var s5pStack = ee.Image.cat([no2, aerAi]);
  var withAir = s5pStack.reduceRegions({
    collection: withOptical,
    reducer: ee.Reducer.mean(),
    scale: 1000,
    tileScale: 4,
  });

  // Reduce WorldPop population sum — explicit output name fixes empty pop_sum
  var withPop = worldPop.reduceRegions({
    collection: withAir,
    reducer: ee.Reducer.sum().setOutputs(['pop_sum']),
    scale: 100,
    tileScale: 4,
  });

  // Attach WGS84 centroid, cell bounds, and metadata
  var finalGrid = withPop.map(function (feat) {
    var geom = feat.geometry().transform('EPSG:4326', 1);
    var centroid = geom.centroid(1).coordinates();
    var coords = ee.List(geom.bounds(1).coordinates().get(0));
    var p0 = ee.List(coords.get(0));
    var p2 = ee.List(coords.get(2));
    return feat.set({
      region: key,
      cell_size_m: cfg.gridSizeM,
      lng: centroid.get(0),
      lat: centroid.get(1),
      min_lng: p0.get(0),
      min_lat: p0.get(1),
      max_lng: p2.get(0),
      max_lat: p2.get(1),
    });
  });

  print('[' + cfg.label + '] S2 scenes:', s2.size(),
        '| Landsat:', landsat.size(),
        '| S5P NO2:', no2Col.size(),
        '| S5P AER_AI:', aerCol.size(),
        '| Cells:', grid.size());

  return {
    cfg: cfg,
    aoi: aoi,
    grid: grid,
    ndvi: ndvi,
    lstC: lstC,
    no2: no2,
    aerAi: aerAi,
    finalGrid: finalGrid,
  };
}

// Queue Drive CSV exports for all selected regions
EXPORT_REGIONS.forEach(function (key) {
  var data = buildRegionDataset(key);
  Export.table.toDrive({
    collection: data.finalGrid,
    description: data.cfg.description,
    folder: DRIVE_FOLDER,
    fileNamePrefix: data.cfg.description,
    fileFormat: 'CSV',
    selectors: [
      'system:index',
      'region', 'cell_size_m',
      'lat', 'lng',
      'min_lng', 'min_lat', 'max_lng', 'max_lat',
      'ndvi', 'ndwi', 'lst_c',
      'no2_umol_m2', 'aer_ai',
      'pop_sum',
      'water_frac', 'bare_frac', 'crop_frac', 'grass_frac', 'built_frac', 'tree_frac',
    ],
  });

  if (key === PREVIEW_REGION) {
    Map.centerObject(data.aoi, data.cfg.zoom);
    Map.addLayer(data.ndvi.clip(data.aoi), { min: 0, max: 0.5, palette: ['#8c510a', '#f6e8c3', '#1b7837'] }, key + ' NDVI');
    Map.addLayer(data.lstC.clip(data.aoi), { min: 38, max: 55, palette: ['#2c7bb6', '#ffffbf', '#d7191c'] }, key + ' LST (°C)');
    Map.addLayer(data.no2.clip(data.aoi), { min: 20, max: 180, palette: ['#eff3ff', '#6baed6', '#fd8d3c', '#bd0026'] }, key + ' NO2 (umol/m2)', false);
    Map.addLayer(data.aerAi.clip(data.aoi), { min: 0, max: 2.0, palette: ['#fef0d9', '#fdcc8a', '#fc8d59', '#b30000'] }, key + ' Dust/Aerosol AI', false);
    Map.addLayer(data.grid.style({ color: '#0f172a', fillColor: '00000000', width: 0.5 }), {}, key + ' Grid');
  }
});
