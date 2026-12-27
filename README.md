# Nineveh Smart Afforestation Map (Iraq Multi-Hazard Platform)

> **خريطة التشجير الذكية لمحافظة نينوى والعراق**  
> Built by a student at **Al-Sharqiya Preparatory School, Mosul, Iraq** for **The Earth Prize**.  
> 🌐 **Live Demo (Cloudflare Pages):** https://nineveh-smart-afforestation-map.pages.dev/

An open-source, bilingual (**Arabic RTL / English LTR**) geospatial web application combining **Summer 2026 satellite composites** with **Firebase / Firestore** community reporting to prioritize smart urban and peri-urban afforestation across Iraq.

Full technical formulas, preprocessing rules, modeled assumptions, known limitations, and the pending field-validation plan are documented in [**`METHODOLOGY.md`**](METHODOLOGY.md).

---

## Satellite Comparison Snapshot (Summer 2026)

Processed via **Google Earth Engine** (`2026-06-01` to `2026-08-31`) from [`public/data/multihazard/summary.json`](public/data/multihazard/summary.json):

| Region | Resolution | Valid Cells (Water Excluded) | Population (`WorldPop`) | Avg `LST` | Avg `NO₂` | Avg `AER_AI` | Avg Score | Max Score | Critical (`≥70`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Mosul (Pilot)** | 750 m | 699 (23) | 255,993 | 51.09 °C | 86.74 μmol/m² | 1.07 | 47.83 | 61 | 0 |
| **Nineveh Governorate** | 5 km | 1,683 (16) | 5,891,331 | **54.49 °C** | 34.84 μmol/m² | 0.92 | 46.43 | 64 | 0 |
| **Baghdad** | 1.25 km | 911 (14) | 4,741,604 | 52.44 °C | **208.09 μmol/m²** | 1.04 | 56.33 | 81 | 151 |
| **Basra** | 1.25 km | 699 (34) | 1,224,785 | 54.18 °C | 79.56 μmol/m² | **1.49** | 65.02 | 79 | 288 |

> **Honest Note:** These figures come directly from satellite screening composites and do not yet include on-ground validation surveys. See [`METHODOLOGY.md`](METHODOLOGY.md) for details (including the per-region `max_pop` normalization note).

---

## Key Features

- **Single-Source Region Switcher:** Switch between **Mosul**, **Nineveh Governorate**, **Baghdad**, and **Basra** with a non-blocking loading indicator that keeps the UI shell and map visible during transitions.
- **5 Environmental Layers:** **Priority**, **Heat (`LST`)**, **Dust (`AER_AI` + bare soil)**, **Air (`NO₂`)**, and **Water Access (`NDWI` + proximity)**.
- **Top-15 Focus Mode:** Defaults to the **15 highest-priority cells** per region for readability, with a one-click toggle to the **Full Grid**.
- **Localized Decision Popups:** Click any cell to inspect satellite indicators, primary hazard, recommended intervention, and native drought-tolerant tree species (clean English common + scientific names in EN mode, Arabic + scientific names in AR mode).
- **Planting Impact Calculator (Modeled Estimates):** Interactive tree count, species profile, and irrigation mode estimator showing projected canopy shade, cooling (`Δ°C`), peak summer water demand, CO₂ capture, and dust capture—explicitly labeled as *modeled estimates pending field validation*.
- **Community Reports & Admin Moderation (Firebase / Firestore):** Authenticated citizens (Google Sign-In) can suggest planting sites directly on the map and edit their own pending submissions. Administrators review, approve, reject, reopen, locate, or delete reports via `AdminPanel.tsx`.
- **Full Bilingual Support:** Instant **Arabic (RTL)** ↔ **English (LTR)** toggle with `tabular-nums` alignment for all scientific metrics.
- **Basemaps & Mobile UX:** Light (OpenStreetMap), Dark (tile-only filter), and Satellite (Esri World Imagery), plus a responsive mobile bottom navigation bar and swipe-friendly sheets.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Leaflet / `react-leaflet`, `lucide-react`
- **Active Backend & Auth:** **Firebase Authentication (Google Sign-In)** + **Cloud Firestore** (real-time listeners, named database configured in `firebase-applet-config.json`, strict rules in `firestore.rules`)
- **Geospatial Pipeline:** Google Earth Engine (`scripts/gee_export_iraq_multihazard.js`) + Python 3 (`scripts/process_multihazard.py`)
- **Legacy / Optional SQL Reference:** `scripts/legacy/supabase_schema.sql` (inactive — archived for reference only)

---

## Project Structure

```text
├── public/data/                 # Real GEE CSV exports, GeoJSON & processed JSON (do not fabricate)
│   └── multihazard/             # Region JSON files + summary.json
├── scripts/
│   ├── gee_export_iraq_multihazard.js
│   ├── process_multihazard.py
│   └── legacy/
│       └── supabase_schema.sql  # Inactive historical reference
├── src/
│   ├── components/              # MapView, StatsBento, Header, MobileNavBar, ImpactCalculator, ReportForm, AdminPanel, AboutModal
│   ├── lib/                     # multihazard, i18n, impact, scoring, firebase, reports
│   ├── types/                   # Shared TypeScript interfaces
│   ├── App.tsx
│   └── index.css                # Tailwind v4 + glassmorphism design tokens + Leaflet rules
├── firestore.rules              # Hardened default-deny Firestore security rules
├── firebase-blueprint.json      # Firestore schema blueprint
├── firebase-applet-config.json  # Client Firebase project configuration
├── METHODOLOGY.md               # Scientific methodology, weights, limitations & validation template
└── README.md
```

---

## Running Locally

```bash
# Install dependencies
npm install

# Start development server (port 3000)
npm run dev

# Type-check
npm run lint

# Build for production
npm run build
```

---

## Reproducing the Satellite Data

1. Open [`scripts/gee_export_iraq_multihazard.js`](scripts/gee_export_iraq_multihazard.js) in the [Google Earth Engine Code Editor](https://code.earthengine.google.com/).
2. Run the script and start the queued Google Drive CSV export tasks (`mosul`, `nineveh`, `baghdad`, `basra`).
3. Place the exported CSV files in `public/data/`.
4. Run the processor:
   ```bash
   python3 scripts/process_multihazard.py
   ```
   This regenerates `public/data/multihazard/*.json` and `public/data/multihazard/summary.json`.

---

## Security Notes

- **Active Backend & Rules:** Community reports are stored in Cloud Firestore under `/citizen_reports` with hardened default-deny rules in [`firestore.rules`](firestore.rules) (public reads are restricted to `approved` reports; authenticated verified users may create `pending` reports and edit their own pending entries; only designated admins can moderate or delete).
- **Client Firebase Config:** `firebase-applet-config.json` contains standard public Firebase web client identifiers (no private keys or service-account secrets exist in this repository).
- **Action Required for Project Owner:** In **Google Cloud Console → APIs & Services → Credentials**, restrict the Firebase browser `apiKey` to your authorized HTTP referrers (your production and development domains) so it cannot be reused from unauthorized sites.

---

## Data Attributions

- **Sentinel-2 SR Harmonized & Sentinel-5P TROPOMI:** European Space Agency (ESA) / Copernicus Programme
- **Landsat 8/9 Collection 2 Level-2:** NASA / USGS
- **ESA WorldCover v200 (10 m):** European Space Agency (ESA)
- **WorldPop (100 m Iraq):** WorldPop Global Project
- **Basemaps:** © OpenStreetMap contributors; Satellite tiles © Esri, Maxar, Earthstar Geographics

---

## نبذة بالعربية

**خريطة التشجير الذكية لمحافظة نينوى والعراق** — منصة ويب جغرافية مفتوحة المصدر وثنائية اللغة (**العربية RTL / الإنجليزية LTR**) طُوِّرت من قِبل طالب في **الإعدادية الشرقية في الموصل** للمشاركة في مسابقة **The Earth Prize**.

- **البيانات:** تعتمد المنصة على مركّبات أقمار صناعية حقيقية لصيف **2026** (`2026-06-01` إلى `2026-08-31`) عبر **Google Earth Engine** لتغطية **الموصل (750 م)، محافظة نينوى (5 كم)، بغداد (1.25 كم)، والبصرة (1.25 كم)**.
- **المؤشرات والأزمات البيئية:** الجزر الحرارية (`Landsat 8/9 LST`)، العواصف الترابية والتربة العارية (`Sentinel-5P AER_AI` + `ESA WorldCover`)، تلوث الهواء (`Sentinel-5P NO₂`)، الغطاء النباتي وتوفر المياه (`Sentinel-2 NDVI / NDWI`)، والتعرض السكاني (`WorldPop`).
- **قاعدة البيانات الحالية:** تعمل مقترحات المواطنين ولوحة مراجعة المشرفين عبر **Firebase Authentication (تسجيل الدخول بحساب Google)** و**Cloud Firestore** مع قواعد حماية صارمة في `firestore.rules` (ملف `scripts/legacy/supabase_schema.sql` محفوظ كمرجع تاريخي فقط وغير مُفعَّل).
- **الشفافية العلمية:** القيم في **حاسبة الأثر** هي **تقديرات نموذجية تخطيطية** بانتظار المعايرة الميدانية المحلية، والتفاصيل الرياضية الكاملة والقيود المعروفة وخطة التحقق الميداني موثّقة في ملف [`METHODOLOGY.md`](METHODOLOGY.md).
- **ملاحظة أمنية لمالك المشروع:** يُرجى تقييد مفتاح `apiKey` الخاص بمتصفح Firebase داخل **Google Cloud Console** عبر قصره على نطاقات الويب المصرح بها (HTTP referrers)، والإبقاء على قواعد `firestore.rules` بصيغتها المقيدة (default-deny).

---

## License

MIT / educational open-source license (see [`LICENSE`](LICENSE)). Satellite datasets remain attributed to their respective open data providers listed above.
