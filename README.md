# Nineveh Smart Afforestation Map (Iraq Multi-Hazard Platform)

> **خريطة التشجير الذكية لمحافظة نينوى والعراق**  
> Built by a student at **Al-Sharqiya Preparatory School, Mosul, Iraq** for **The Earth Prize**.

An open-source, bilingual (**Arabic RTL / English LTR**) geospatial web platform that uses **real Summer 2026 satellite data** to prioritize smart urban & peri-urban afforestation across Iraq—addressing **four interconnected environmental crises** at once:

1. **Urban Heat Islands (UHI)** — Landsat 8/9 Collection 2 Level-2 median Land Surface Temperature (`LST °C`)
2. **Dust Storms & Desertification** — ESA WorldCover bare-soil fraction + Sentinel-5P Absorbing Aerosol Index (`AER_AI`)
3. **Air Pollution** — Sentinel-5P TROPOMI tropospheric `NO₂` (`μmol/m²`)
4. **Water Scarcity & Drought Stress** — Sentinel-2 `NDWI` + proximity to water bodies + drought-tolerant Iraqi native species

---

## Real Satellite Comparison (Summer 2026)

Processed from **Google Earth Engine (Community Tier)** across `2026-06-01` to `2026-08-31` on a **unified national multi-hazard scale**:

| Region | Resolution | Valid Cells | Population (`WorldPop`) | Avg `LST` | Avg `NO₂` | Avg `AER_AI` | Critical (`≥70`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Mosul (Pilot)** | 750 m | 699 | 255,993 | 51.09 °C | 86.74 μmol/m² | 1.07 | 0 |
| **Nineveh Governorate** | 5 km | 1,683 | 5,891,331 | **54.49 °C** | 34.84 μmol/m² | 0.92 | 0 |
| **Baghdad** | 1.25 km | 911 | 4,741,604 | 52.44 °C | **208.09 μmol/m²** | 1.04 | 151 |
| **Basra** | 1.25 km | 699 | 1,224,785 | 54.18 °C | 79.56 μmol/m² | **1.49** | 288 |

**Key Findings:**
- **Baghdad** is Iraq's primary **air pollution** hotspot (`NO₂` avg `208.09 μmol/m²` — more than 2× Mosul and ~6× rural Nineveh).
- **Basra** is the primary **dust/aerosol** hotspot (`AER_AI` avg `1.49`) combined with extreme heat (`54.18 °C`).
- **Nineveh Governorate** records the highest regional **surface temperature** (`54.49 °C`) with low `NO₂`, showing that **green-belt windbreaks** are the top priority around Nineveh while **air-purifying corridors** lead in Baghdad.

---

## Features

- **National Region Switcher:** Instantly fly between **Mosul**, **Nineveh Governorate**, **Baghdad**, and **Basra**.
- **5 Environmental Layers:** Toggle between **Priority**, **Heat (`LST`)**, **Dust (`AER_AI` + bare soil)**, **Air (`NO₂`)**, and **Water Access (`NDWI` + proximity)**.
- **Top-15 Focus Mode:** Opens on the **15 highest-priority planting sites** to avoid visual clutter, with a one-click toggle to view the **Full Grid**.
- **Actionable Decision Popups:** Each cell displays its `Primary Hazard`, recommended `Intervention` (*Green Belt Windbreak*, *Air-Purifying Corridor*, *Urban Shade Trees*, *Pocket Park*, *Riparian Buffer*), satellite indicators, and **drought-tolerant Iraqi native species**.
- **Community Reporting (Phase 3):** Citizens and students can suggest real planting sites directly on the map (`localStorage` fallback + optional Supabase REST integration with strict RLS).
- **Bilingual UI:** Instant **Arabic (RTL)** ↔ **English (LTR)** switching with zero reload.
- **Basemaps:** OpenStreetMap Light, Dark (CSS filter), and Esri World Imagery (Satellite).
- **Open Data for Judges:** Raw CSV exports and processed JSON/GeoJSON files are committed inside `public/data/`.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Leaflet / `react-leaflet`, `lucide-react`
- **Geospatial Pipeline:** Google Earth Engine (JavaScript API), Python 3
- **Optional Backend:** Supabase (PostgreSQL + Row Level Security, see `scripts/supabase_schema.sql`)

---

## Running Locally

```bash
# Install dependencies (Bun or npm)
bun install
# or: npm install

# Start development server
bun run dev
# or: npm run dev

# Build for production
bun run build
```

Optional environment variables (`.env.example`):
```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

---

## Reproducing the Satellite Data

1. Open [scripts/gee_export_iraq_multihazard.js](scripts/gee_export_iraq_multihazard.js) in the [Google Earth Engine Code Editor](https://code.earthengine.google.com/).
2. Run the script and start the queued Drive CSV export tasks (`mosul`, `nineveh`, `baghdad`, `basra`).
3. Download the CSV files into `public/data/`.
4. Run the processor:
   ```bash
   python3 scripts/process_multihazard.py
   ```
   This regenerates `public/data/multihazard/*.json` and `summary.json`.

---

## Scientific Notes & Limitations

- Satellite grids (`750m`–`5km`) are designed as a **screening and prioritization tool** to identify where to inspect and plant first—they do not replace local ground surveys for land ownership, underground utilities, or irrigation access.
- Water cells (`water_frac > 0.35` or `ndvi < 0.0`) are excluded automatically before scoring.
- Community reports allow students, municipalities, and residents to validate real candidate sites on the ground.

---

## نبذة سريعة بالعربية

منصة مفتوحة المصدر ثنائية اللغة (العربية RTL / الإنجليزية LTR) تستخدم بيانات أقمار صناعية حقيقية (**صيف 2026**) من **Google Earth Engine** لتحديد أولويات التشجير الذكي في **الموصل، محافظة نينوى، بغداد، والبصرة**.

تجمع المنصة بين **4 تحديات بيئية مترابطة**: الجزر الحرارية (`Landsat 8/9 LST`)، العواصف الترابية (`Sentinel-5P AER_AI`)، تلوث الهواء (`Sentinel-5P NO₂`)، وندرة المياه (`Sentinel-2 NDWI`) مع توزيع السكان (`WorldPop`) وتوصيات عملية لكل موقع بأنواع الأشجار العراقية المقاومة للجفاف.

---

## License

Created for educational and environmental competition purposes (**The Earth Prize**). Satellite source data belong to their respective open providers (ESA Copernicus, NASA/USGS, ESA WorldCover, WorldPop).
