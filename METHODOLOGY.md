# Methodology — Nineveh Smart Afforestation Map (Iraq Multi-Hazard Platform)

This document records the exact satellite data sources, processing rules, scoring formula, modeled calculator assumptions, known limitations, and pending field-validation plan implemented in this repository. All parameters below are transcribed directly from:

- [`scripts/gee_export_iraq_multihazard.js`](scripts/gee_export_iraq_multihazard.js)
- [`scripts/process_multihazard.py`](scripts/process_multihazard.py)
- [`src/lib/impact.ts`](src/lib/impact.ts)
- [`public/data/multihazard/summary.json`](public/data/multihazard/summary.json)

---

## 1. Study Period & Spatial Reference

- **Date Range:** `2026-06-01` to `2026-08-31` (Summer 2026 composite)
- **Grid Projection:** `EPSG:32638` (WGS 84 / UTM Zone 38N)
- **Output Coordinates:** `EPSG:4326` (WGS 84 latitude/longitude centroids and bounding rectangles)

### Active Exported Regions

| Region Key | Label | Bounding Box `[minLng, minLat, maxLng, maxLat]` | Grid Size | Optical Reduction Scale | Valid / Raw Cells | Water Excluded |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| `mosul` | Mosul (Pilot) | `[43.05, 36.26, 43.26, 36.44]` | `750 m` | `30 m` | `699 / 722` | `23` |
| `nineveh` | Nineveh Governorate | `[41.45, 35.45, 44.15, 36.95]` | `5000 m` | `60 m` | `1,683 / 1,699` | `16` |
| `baghdad` | Baghdad | `[44.18, 33.15, 44.58, 33.48]` | `1250 m` | `30 m` | `911 / 925` | `14` |
| `basra` | Basra | `[47.65, 30.38, 48.02, 30.65]` | `1250 m` | `30 m` | `699 / 733` | `34` |

*(Note: `erbil` is defined in `scripts/gee_export_iraq_multihazard.js` as an optional region but is not currently included in `EXPORT_REGIONS` or `public/data/multihazard/`.)*

---

## 2. Satellite Datasets & Preprocessing

| Indicator | Earth Engine Collection | Filtering / Masking | Derivation & Unit | Reduction Scale |
| :--- | :--- | :--- | :--- | :---: |
| **NDVI** | `COPERNICUS/S2_SR_HARMONIZED` | `CLOUDY_PIXEL_PERCENTAGE < 20`; `QA60` bits `10` (cloud) & `11` (cirrus) masked; reflectance `/ 10000` | Median composite `(B8 - B4) / (B8 + B4)` (unitless) | `30 m` (`60 m` Nineveh) |
| **NDWI** | `COPERNICUS/S2_SR_HARMONIZED` | Same as NDVI | Median composite `(B3 - B8) / (B3 + B8)` (unitless) | `30 m` (`60 m` Nineveh) |
| **LST (°C)** | `LANDSAT/LC08/C02/T1_L2` + `LANDSAT/LC09/C02/T1_L2` | `CLOUD_COVER < 20`; `QA_PIXEL` bits `3` & `4` masked | Median composite `ST_B10 * 0.00341802 + 149.0 - 273.15` (°C) | `30 m` (`60 m` Nineveh) |
| **Land Cover Fractions** | `ESA/WorldCover/v200` (first image) | Clipped to region AOI | Mean fraction per class: `water` (`80`), `bare` (`60`), `crop` (`40`), `grass` (`30`), `built` (`50`), `tree` (`10`) | `30 m` (`60 m` Nineveh) |
| **Tropospheric NO₂** | `COPERNICUS/S5P/OFFL/L3_NO2` | Filtered by AOI & date range | Median `tropospheric_NO2_column_number_density * 1e6` (`μmol/m²`) | `1000 m` |
| **Aerosol Index (AER_AI)** | `COPERNICUS/S5P/OFFL/L3_AER_AI` | Filtered by AOI & date range | Median `absorbing_aerosol_index` (unitless) | `1000 m` |
| **Population (`pop_sum`)** | `WorldPop/GP/100m/pop` | Filtered `country == 'IRQ'`, sorted latest by `system:time_start` | `ee.Reducer.sum()` of `population` band | `100 m` |

---

## 3. Water Exclusion & Water Access Classification

Implemented in `scripts/process_multihazard.py`:

1. **Water Body Exclusion:** A grid cell is excluded from scoring and recorded as a reference water point if:
   - `water_frac > 0.35`, OR
   - `ndvi < 0.0`
2. **Distance to Nearest Water Cell (`dist_km`):** Computed as the minimum Haversine distance from the cell centroid to any excluded water point within the same region (defaults to `10.0 km` if no water points exist in that region).
3. **Water Access Tier (`water_access` / moisture bucket):**
   - `high` (`wet`): `dist_km <= 1.5` OR `ndwi > -0.15` OR `water_frac > 0.08`
   - `medium` (`moderate`): `dist_km <= 4.0` OR `ndwi > -0.28`
   - `low` (`dry`): otherwise

---

## 4. Multi-Hazard Normalization & Composite Priority Score

Each sub-score is clamped to `[0, 1]` via `clamp01(x) = max(0.0, min(1.0, x))`:

- **Heat (`heat_n`):** `clamp01((lst_c - 38.0) / (58.0 - 38.0))`
- **Vegetation Deficit (`veg_deficit_n`):** `1.0 - clamp01((ndvi - 0.02) / (0.35 - 0.02))`
- **Dust & Bare Soil (`dust_n`):** `clamp01(0.60 * bare_frac + 0.40 * clamp01((aer_ai - 0.4) / (1.8 - 0.4)))`
- **Air Pollution NO₂ (`air_n`):** `clamp01((no2_umol_m2 - 30.0) / (220.0 - 30.0))`
- **Exposure (`exposure_n`):** `clamp01(0.55 * clamp01(pop_sum / max_pop) + 0.45 * clamp01(built_frac / 0.85))`

> **Important comparability note:** `LST`, `NDVI`, `AER_AI`, and `NO₂` use fixed national reference ranges across all four regions. However, `max_pop` is calculated **per region** (line 131 of `scripts/process_multihazard.py`), meaning the population component of `exposure_n` is normalized relative to each region's own densest cell rather than a single national maximum.

### Weighted Composite Score (`0–100`)

```text
priority_score = round(
  100 * (
    0.30 * heat_n
  + 0.25 * veg_deficit_n
  + 0.20 * dust_n
  + 0.15 * air_n
  + 0.10 * exposure_n
  )
)
```

### Priority Categories

- `critical`: `priority_score >= 70`
- `medium`: `45 <= priority_score <= 69`
- `low`: `priority_score <= 44`

*(In the current Summer 2026 datasets, Mosul max score is `61` and Nineveh max score is `64`, so both show `0` critical cells under the unified national threshold `≥ 70`, whereas Baghdad has `151` and Basra has `288`.)*

### Primary Hazard & Suggested Intervention Rules

- **`primary_hazard`:** The single highest normalized hazard score (`heat`, `dust`, `air`, or `vegetation`).
- **`intervention`:** Evaluated in order:
  1. `riparian_buffer`: `water_access == 'high'` and `built_frac < 0.35`
  2. `windbreak_belt`: `primary_hazard == 'dust'` and `built_frac < 0.30`
  3. `air_corridor`: `primary_hazard == 'air'` and `built_frac >= 0.30`
  4. `urban_shade`: `category == 'critical'` and `built_frac >= 0.25`
  5. `pocket_park`: otherwise

---

## 5. Impact Calculator Model Assumptions (Estimates Only)

The interactive Impact Calculator (`src/lib/impact.ts`) provides **modeled planning estimates**—not field measurements—to compare planting scenarios prior to ground survey.

### Species Profiles (`SPECIES_PROFILES`)

| Profile Key | Mature Canopy (`m²/tree`) | Peak Summer Water Baseline (`L/tree/week`, drip) | Mature Annual CO₂ (`kg/tree/yr`) | Cooling Multiplier | Dust Capture Rating (`0–100`) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `native_mix` | `26` | `75` | `19` | `1.00` | `76` |
| `sidr_olive` | `22` | `60` | `17` | `0.92` | `72` |
| `windbreak_belt` | `32` | `92` | `23` | `1.04` | `92` |
| `shade_street` | `30` | `88` | `21` | `1.15` | `68` |

### Irrigation Water Factors (`IRRIGATION_FACTORS`)

- `drip`: `1.00` (baseline)
- `treated_greywater`: `0.55` (net freshwater/potable demand multiplier)
- `surface`: `1.65`

### Derived Formulas

- `canopyAreaM2 = treeCount * canopyAreaM2_per_tree`
- `canopyCoveragePct = min(100, (canopyAreaM2 / cell_size_m²) * 100)`
- `heatBoost = 1.12` if linked zone `lst_c >= 50 °C`, else `1.0`
- `coolingDeltaC = min(4.5, max(0.05, min(1, canopyAreaM2 / max(0.12 * cell_size_m², 18000)) * 3.6 * coolingMultiplier * heatBoost))`
- `freshwaterM3PerWeek = (treeCount * summerLitersPerWeek * waterFactor) / 1000`
- `annualCo2Tons = (treeCount * co2KgPerYear) / 1000`
- `equivalentCars = annualCo2Tons / 4.6`
- `dustCapturePct = round(dustCaptureScore * (0.45 + 0.55 * min(1, treeCount / 450)))`

---

## 6. Known Limitations

1. **Spatial Resolution:** Grid cells are `750 m` (Mosul), `1,250 m` (Baghdad, Basra), and `5,000 m` (Nineveh). Sentinel-5P `NO₂` and `AER_AI` are reduced at `1,000 m` native scale. The tool identifies *candidate zones*, not exact sidewalk plots.
2. **Missing Ground Layers:** The current dataset does **not** include land ownership/cadastral boundaries, underground utilities (gas/water/power), municipal zoning, soil salinity/EC, soil depth, or live irrigation-network pressure.
3. **Satellite vs. Air Temperature:** `LST` measures *skin/surface* temperature observed by Landsat thermal infrared during daytime overpasses, not shaded pedestrian air temperature (`2 m` height).
4. **Regional `max_pop` Scaling:** As noted in Section 4, `exposure_n` normalizes population against each region's own maximum rather than a unified national maximum.
5. **Uncalibrated Calculator Outputs:** Cooling (`Δ°C`), CO₂ capture, sapling survival rates, and peak summer water demand in `src/lib/impact.ts` are **modeled planning approximations** and have **not yet been validated** against local Mosul/Iraq field trials.

---

## 7. Ground-Truth Validation Plan (Pending — No Field Data Recorded Yet)

> **Status:** Planned / pending local field execution. **Zero field-validation numbers are claimed in this repository.**

To calibrate the screening grid and calculator before real-world planting, conduct the following protocol across a stratified sample of candidate cells (e.g., 10–15 Mosul sites spanning `low`, `medium`, and `high` water access):

| Check ID | Field Measurement | Suggested Method | Target Metric | Current Status |
| :--- | :--- | :--- | :--- | :---: |
| `V-01` | Land tenure & permission | Municipal / school administration record check | Verified public/permitted plot | Pending |
| `V-02` | Overhead/underground utilities | On-site visual survey + utility clearance | Safe setback confirmed | Pending |
| `V-03` | Actual irrigation availability | Check standpipe, borewell, greywater line, or tanker access | Distance (m), flow rate, reliability | Pending |
| `V-04` | Soil salinity, pH & compaction | Handheld EC/pH meter or local university lab sample | Species suitability confirmed | Pending |
| `V-05` | Microclimate baseline | Shaded air temp (`2 m`) + IR surface temp vs. Landsat `LST` | Logged summer daytime readings | Pending |
| `V-06` | Post-planting survival & water use | Quarterly sapling survival count & metered drip volume | 6-month / 12-month survival % & `L/tree/week` | Pending |

### Field Log Template

| Date | Cell ID | Lat, Lng | Site Name | Water Verified? (Y/N) | Soil EC/pH | Observed Obstacles | Notes / Action |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| _TBD_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ | _TBD_ | _Pending field survey_ |
