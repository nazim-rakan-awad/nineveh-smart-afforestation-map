#!/usr/bin/env python3
"""
Iraq Multi-Hazard Smart Afforestation — Satellite Data Processor
Processes 4 real Google Earth Engine CSV exports (Summer 2026):
  - mosul_multihazard_750m_2026.csv
  - nineveh_multihazard_5km_2026.csv
  - baghdad_multihazard_1250m_2026.csv
  - basra_multihazard_1250m_2026.csv

Outputs JSON datasets + national comparison summary into `public/data/multihazard/`.
"""

import csv
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "public" / "data"
OUT_DIR = DATA_DIR / "multihazard"

REGIONS = [
    {
        "key": "mosul",
        "csv": "mosul_multihazard_750m_2026.csv",
        "name_ar": "الموصل",
        "name_en": "Mosul",
        "cell_size_m": 750,
        "center": [36.345, 43.145],
        "zoom": 12,
        "role": "pilot",
    },
    {
        "key": "nineveh",
        "csv": "nineveh_multihazard_5km_2026.csv",
        "name_ar": "محافظة نينوى",
        "name_en": "Nineveh Governorate",
        "cell_size_m": 5000,
        "center": [36.20, 42.80],
        "zoom": 8,
        "role": "regional",
    },
    {
        "key": "baghdad",
        "csv": "baghdad_multihazard_1250m_2026.csv",
        "name_ar": "بغداد",
        "name_en": "Baghdad",
        "cell_size_m": 1250,
        "center": [33.315, 44.366],
        "zoom": 11,
        "role": "national",
    },
    {
        "key": "basra",
        "csv": "basra_multihazard_1250m_2026.csv",
        "name_ar": "البصرة",
        "name_en": "Basra",
        "cell_size_m": 1250,
        "center": [30.508, 47.82],
        "zoom": 11,
        "role": "national",
    },
]

# Iraqi native drought-tolerant species recommendations by region & water profile
SPECIES_MAP = {
    "mosul": {
        "dry": ["Ziziphus spina-christi (سدر / نبق)", "Tamarix aphylla (أثل)", "Ceratonia siliqua (خرنوب)"],
        "moderate": ["Olea europaea (زيتون)", "Melia azedarach (سبحبح)", "Cupressus sempervirens (سرو)"],
        "wet": ["Populus euphratica (غرب / حور فراتي)", "Salix alba (صفصاف)", "Morus alba (توت أبيض)"],
    },
    "nineveh": {
        "dry": ["Tamarix aphylla (أثل)", "Ziziphus spina-christi (سدر / نبق)", "Haloxylon persicum (غضا)"],
        "moderate": ["Olea europaea (زيتون)", "Ceratonia siliqua (خرنوب)", "Pistacia vera (فستق)"],
        "wet": ["Populus euphratica (غرب / حور فراتي)", "Salix alba (صفصاف)", "Morus alba (توت)"],
    },
    "baghdad": {
        "dry": ["Ziziphus spina-christi (سدر / نبق)", "Conocarpus lancifolius (كونوكاربس محدود)", "Tamarix (أثل)"],
        "moderate": ["Phoenix dactylifera (نخيل التمر)", "Citrus aurantium (نارنج)", "Albizia lebbeck (ألبيزيا)"],
        "wet": ["Phoenix dactylifera (نخيل التمر)", "Populus euphratica (غرب)", "Eucalyptus (يوكالبتوس)"],
    },
    "basra": {
        "dry": ["Tamarix aphylla (أثل مقاوم للملوحة)", "Ziziphus spina-christi (سدر)", "Prosopis cineraria (غاف)"],
        "moderate": ["Phoenix dactylifera (نخيل التمر)", "Albizia lebbeck (ألبيزيا)", "Thespesia populnea (ثيسبيزيا)"],
        "wet": ["Phoenix dactylifera (نخيل التمر)", "Avicennia marina (قرم ساحلي عند الضفاف المالحة)", "Tamarix (أثل)"],
    },
}


def clamp01(val: float) -> float:
    return max(0.0, min(1.0, val))


def to_float(row: dict, key: str, default: float = 0.0) -> float:
    raw = row.get(key)
    if raw is None or raw == "" or str(raw).lower() in ("nan", "null"):
        return default
    return float(raw)


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def process_region(cfg: dict) -> dict:
    csv_path = DATA_DIR / cfg["csv"]
    with open(csv_path, newline="", encoding="utf-8") as f:
        rows = list(csv.DictReader(f))

    raw_count = len(rows)
    water_points = []
    valid_rows = []

    for row in rows:
        water_frac = to_float(row, "water_frac", 0.0)
        ndvi = to_float(row, "ndvi", 0.0)
        lat = to_float(row, "lat")
        lng = to_float(row, "lng")
        if water_frac > 0.35 or ndvi < 0.0:
            water_points.append((lat, lng))
            continue
        valid_rows.append(row)

    # Use robust national reference scales so all 4 regions are directly comparable!
    # LST: 38°C .. 58°C | NDVI: 0.02 .. 0.35 | NO2: 30 .. 220 umol/m^2 | AER_AI: 0.4 .. 1.8
    max_pop = max((to_float(r, "pop_sum", 0.0) for r in valid_rows), default=1.0) or 1.0

    cells = []
    counts = {"critical": 0, "medium": 0, "low": 0}
    hazard_counts = {"heat": 0, "dust": 0, "air": 0, "vegetation": 0}

    for row in valid_rows:
        lat = to_float(row, "lat")
        lng = to_float(row, "lng")
        min_lat = to_float(row, "min_lat")
        min_lng = to_float(row, "min_lng")
        max_lat = to_float(row, "max_lat")
        max_lng = to_float(row, "max_lng")

        ndvi = to_float(row, "ndvi")
        ndwi = to_float(row, "ndwi")
        lst_c = to_float(row, "lst_c")
        no2 = to_float(row, "no2_umol_m2")
        aer_ai = to_float(row, "aer_ai")
        pop_sum = to_float(row, "pop_sum")
        water_frac = to_float(row, "water_frac")
        bare_frac = to_float(row, "bare_frac")
        crop_frac = to_float(row, "crop_frac")
        grass_frac = to_float(row, "grass_frac")
        built_frac = to_float(row, "built_frac")
        tree_frac = to_float(row, "tree_frac")

        # Distance to nearest water cell in this region
        if water_points:
            dist_km = min(haversine_km(lat, lng, wlat, wlng) for wlat, wlng in water_points)
        else:
            dist_km = 10.0

        if dist_km <= 1.5 or ndwi > -0.15 or water_frac > 0.08:
            water_access = "high"
            moisture_bucket = "wet"
        elif dist_km <= 4.0 or ndwi > -0.28:
            water_access = "medium"
            moisture_bucket = "moderate"
        else:
            water_access = "low"
            moisture_bucket = "dry"

        # Normalized hazard sub-scores (0..1)
        heat_n = clamp01((lst_c - 38.0) / (58.0 - 38.0))
        veg_deficit_n = 1.0 - clamp01((ndvi - 0.02) / (0.35 - 0.02))
        dust_n = clamp01(0.60 * bare_frac + 0.40 * clamp01((aer_ai - 0.4) / (1.8 - 0.4)))
        air_n = clamp01((no2 - 30.0) / (220.0 - 30.0))
        exposure_n = clamp01(0.55 * clamp01(pop_sum / max_pop) + 0.45 * clamp01(built_frac / 0.85))

        # Multi-hazard weighted priority score (0..100)
        priority_score = round(
            100.0
            * (
                0.30 * heat_n
                + 0.25 * veg_deficit_n
                + 0.20 * dust_n
                + 0.15 * air_n
                + 0.10 * exposure_n
            )
        )

        if priority_score >= 70:
            category = "critical"
        elif priority_score >= 45:
            category = "medium"
        else:
            category = "low"
        counts[category] += 1

        hazards = {
            "heat": round(heat_n * 100),
            "dust": round(dust_n * 100),
            "air": round(air_n * 100),
            "vegetation": round(veg_deficit_n * 100),
        }
        primary_hazard = max(hazards, key=hazards.get)
        hazard_counts[primary_hazard] += 1

        # Actionable intervention type
        if water_access == "high" and built_frac < 0.35:
            intervention = "riparian_buffer"
        elif primary_hazard == "dust" and built_frac < 0.30:
            intervention = "windbreak_belt"
        elif primary_hazard == "air" and built_frac >= 0.30:
            intervention = "air_corridor"
        elif category == "critical" and built_frac >= 0.25:
            intervention = "urban_shade"
        else:
            intervention = "pocket_park"

        cell_id = f"{cfg['key']}-{row.get('system:index', len(cells))}"
        cells.append(
            {
                "id": cell_id,
                "region": cfg["key"],
                "lat": round(lat, 5),
                "lng": round(lng, 5),
                "bounds": [[round(min_lat, 5), round(min_lng, 5)], [round(max_lat, 5), round(max_lng, 5)]],
                "ndvi": round(ndvi, 4),
                "ndwi": round(ndwi, 4),
                "lst_c": round(lst_c, 2),
                "no2_umol_m2": round(no2, 2),
                "aer_ai": round(aer_ai, 3),
                "pop_sum": round(pop_sum),
                "water_frac": round(water_frac, 4),
                "bare_frac": round(bare_frac, 4),
                "crop_frac": round(crop_frac, 4),
                "grass_frac": round(grass_frac, 4),
                "built_frac": round(built_frac, 4),
                "tree_frac": round(tree_frac, 4),
                "water_access": water_access,
                "priority_score": priority_score,
                "category": category,
                "hazards": hazards,
                "primary_hazard": primary_hazard,
                "intervention": intervention,
                "recommended_species": SPECIES_MAP[cfg["key"]][moisture_bucket],
            }
        )

    avg = lambda field: round(sum(c[field] for c in cells) / len(cells), 2) if cells else 0
    total_pop = sum(c["pop_sum"] for c in cells)

    out_path = OUT_DIR / f"{cfg['key']}.json"
    out_path.write_text(
        json.dumps(
            {
                "region": cfg["key"],
                "name_ar": cfg["name_ar"],
                "name_en": cfg["name_en"],
                "cell_size_m": cfg["cell_size_m"],
                "center": cfg["center"],
                "zoom": cfg["zoom"],
                "source": "Google Earth Engine (Summer 2026: Sentinel-2, Landsat 8/9, Sentinel-5P, ESA WorldCover, WorldPop)",
                "cells": cells,
            },
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )

    return {
        "key": cfg["key"],
        "name_ar": cfg["name_ar"],
        "name_en": cfg["name_en"],
        "cell_size_m": cfg["cell_size_m"],
        "center": cfg["center"],
        "zoom": cfg["zoom"],
        "role": cfg["role"],
        "raw_cells": raw_count,
        "water_excluded": len(water_points),
        "valid_cells": len(cells),
        "total_pop": total_pop,
        "counts": counts,
        "hazard_counts": hazard_counts,
        "avg_lst_c": avg("lst_c"),
        "avg_ndvi": avg("ndvi"),
        "avg_no2_umol_m2": avg("no2_umol_m2"),
        "avg_aer_ai": avg("aer_ai"),
        "avg_priority": avg("priority_score"),
        "max_priority": max((c["priority_score"] for c in cells), default=0),
    }


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    summaries = []
    for cfg in REGIONS:
        summary = process_region(cfg)
        summaries.append(summary)
        print(
            f"[{summary['key']:7s}] valid={summary['valid_cells']:4d} (water={summary['water_excluded']:3d}) | "
            f"crit={summary['counts']['critical']:3d} med={summary['counts']['medium']:4d} low={summary['counts']['low']:4d} | "
            f"LST={summary['avg_lst_c']}°C NO2={summary['avg_no2_umol_m2']} AER={summary['avg_aer_ai']} "
            f"pop={summary['total_pop']:,}"
        )

    summary_path = OUT_DIR / "summary.json"
    summary_path.write_text(
        json.dumps({"generated_for": "Summer 2026", "regions": summaries}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"\nSaved national summary to {summary_path}")


if __name__ == "__main__":
    main()
