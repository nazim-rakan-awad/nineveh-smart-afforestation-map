#!/usr/bin/env python3
"""
Process Google Earth Engine satellite CSV export for Mosul (Summer 2026)
into the frontend JSON dataset and a full GeoJSON file for judges.

Data sources:
- Sentinel-2 SR Harmonized (NDVI, Summer 2026: 2026-06-01 to 2026-08-31)
- Landsat 8/9 Collection 2 Level-2 (LST °C, Summer 2026)
- ESA WorldCover v200 (10m land cover fractions: built, water, bare, grass, tree)

Scientific Priority Formula (because WorldPop pop_sum was empty in the export,
built_frac from ESA WorldCover 10m is used as a proxy for urban/human exposure):
  Low_NDVI       = 1 - clamp((ndvi - 0.05) / (0.30 - 0.05), 0, 1)  [weight 0.40]
  High_LST       = clamp((lst_c - 44.0) / (56.5 - 44.0), 0, 1)     [weight 0.35]
  Urban_Exposure = clamp(built_frac / 0.90, 0, 1)                  [weight 0.25]
  Priority_Score = round(100 * (0.40 * Low_NDVI + 0.35 * High_LST + 0.25 * Urban_Exposure))

Water exclusion:
  Cells with water_frac > 0.35 or ndvi < 0.0 are excluded as water bodies.
"""

from __future__ import annotations

import csv
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INPUT_CSV = ROOT / "public" / "data" / "mosul_satellite_grid_750m_2026.csv"
OUTPUT_JSON = ROOT / "public" / "data" / "mosul_priority_zones.json"
OUTPUT_GEOJSON = ROOT / "public" / "data" / "mosul_priority_grid.geojson"


def clamp(val: float, lo: float = 0.0, hi: float = 1.0) -> float:
    return max(lo, min(hi, val))


def parse_float(val: str, default: float = 0.0) -> float:
    try:
        v = val.strip()
        if not v:
            return default
        return float(v)
    except (ValueError, AttributeError):
        return default


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def interpolate_river_lng(lat: float, river_pts: list[tuple[float, float]]) -> float:
    """Estimate Tigris River longitude at a given latitude using sorted water cells."""
    if not river_pts:
        return 43.15
    if lat <= river_pts[0][0]:
        return river_pts[0][1]
    if lat >= river_pts[-1][0]:
        return river_pts[-1][1]
    for i in range(len(river_pts) - 1):
        lat0, lng0 = river_pts[i]
        lat1, lng1 = river_pts[i + 1]
        if lat0 <= lat <= lat1:
            if abs(lat1 - lat0) < 1e-9:
                return (lng0 + lng1) / 2.0
            t = (lat - lat0) / (lat1 - lat0)
            return lng0 + t * (lng1 - lng0)
    return river_pts[-1][1]


def classify_priority(score: int) -> str:
    if score >= 70:
        return "critical"
    if score >= 45:
        return "medium"
    return "low"


def recommend_species(water_access: str, lst_c: float) -> tuple[list[str], list[str]]:
    if water_access == "high":
        return (
            ["الزيتون (Olea europaea)", "الصفصاف الفراتي", "السدر (Ziziphus)"],
            ["Olive (Olea europaea)", "Euphrates Poplar", "Sidr (Ziziphus)"],
        )
    if lst_c >= 50.0 or water_access == "low":
        return (
            ["السدر (Ziziphus)", "الأثل (Tamarix)", "الخروب (Ceratonia)"],
            ["Sidr (Ziziphus)", "Tamarisk (Tamarix)", "Carob (Ceratonia)"],
        )
    return (
        ["السدر (Ziziphus)", "الصنوبر الحلبي", "الزيتون (Olea europaea)"],
        ["Sidr (Ziziphus)", "Aleppo Pine", "Olive (Olea europaea)"],
    )


def build_notes(
    priority_level: str,
    side: str,
    ndvi: float,
    lst_c: float,
    built_frac: float,
    tree_frac: float,
    water_access: str,
) -> tuple[str, str]:
    side_ar = "الجانب الأيسر" if side == "east" else "الجانب الأيمن"
    side_en = "East Bank" if side == "east" else "West Bank"
    built_pct = round(built_frac * 100)
    tree_pct = round(tree_frac * 100)

    if priority_level == "critical":
        notes_ar = (
            f"خلية حرجة في {side_ar}: غطاء نباتي منخفض جداً (NDVI {ndvi:.2f}) وحرارة سطح "
            f"مرتفعة ({lst_c:.1f}°C) مع كثافة عمرانية {built_pct}%. يوصى بالتشجير الفوري بأشجار مقاومة للجفاف."
        )
        notes_en = (
            f"Critical {side_en} cell: very low vegetation (NDVI {ndvi:.2f}), extreme surface heat "
            f"({lst_c:.1f}°C), and {built_pct}% built-up density. Immediate drought-tolerant planting recommended."
        )
    elif priority_level == "medium":
        water_ar = {"high": "قريب من نهر دجلة", "medium": "متوسط البعد عن دجلة", "low": "بعيد عن نهر دجلة"}[water_access]
        water_en = {"high": "near the Tigris", "medium": "moderate distance from Tigris", "low": "far from the Tigris"}[water_access]
        notes_ar = (
            f"خلية ذات أولوية متوسطة في {side_ar} ({water_ar}): NDVI {ndvi:.2f}، حرارة {lst_c:.1f}°C، "
            f"كثافة عمرانية {built_pct}%، تغطية شجرية {tree_pct}%."
        )
        notes_en = (
            f"Medium-priority {side_en} cell ({water_en}): NDVI {ndvi:.2f}, LST {lst_c:.1f}°C, "
            f"{built_pct}% built-up, {tree_pct}% tree cover."
        )
    else:
        notes_ar = (
            f"خلية منخفضة الأولوية في {side_ar}: غطاء نباتي/شجري أفضل نسبياً (NDVI {ndvi:.2f}، "
            f"أشجار {tree_pct}%) وحرارة سطح أقل ({lst_c:.1f}°C). يوصى بالحفاظ على المساحات الخضراء القائمة."
        )
        notes_en = (
            f"Low-priority {side_en} cell: relatively healthier vegetation/canopy (NDVI {ndvi:.2f}, "
            f"{tree_pct}% trees) and cooler LST ({lst_c:.1f}°C). Focus on conserving existing green cover."
        )
    return notes_ar, notes_en


def main() -> None:
    if not INPUT_CSV.exists():
        raise FileNotFoundError(f"Missing input CSV: {INPUT_CSV}")

    raw_rows: list[dict[str, str]] = []
    with INPUT_CSV.open("r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            raw_rows.append(row)

    # Identify Tigris River water cells to derive bank side & river distance
    water_cells: list[tuple[float, float]] = []
    for row in raw_rows:
        water_frac = parse_float(row.get("water_frac", ""))
        ndvi = parse_float(row.get("ndvi", ""))
        if water_frac > 0.35 or ndvi < 0.0:
            water_cells.append((parse_float(row["lat"]), parse_float(row["lng"])))

    # Group river longitude by rounded latitude band to create a smooth river centerline
    lat_bands: dict[float, list[float]] = {}
    for wlat, wlng in water_cells:
        band = round(wlat, 2)
        lat_bands.setdefault(band, []).append(wlng)
    river_pts = sorted((band, sum(lngs) / len(lngs)) for band, lngs in lat_bands.items())

    zones: list[dict] = []
    features: list[dict] = []
    excluded_water = 0
    counts = {"critical": 0, "medium": 0, "low": 0}

    for row in raw_rows:
        cell_id = row.get("system:index", "").strip()
        lat = parse_float(row["lat"])
        lng = parse_float(row["lng"])
        min_lng = parse_float(row["min_lng"])
        min_lat = parse_float(row["min_lat"])
        max_lng = parse_float(row["max_lng"])
        max_lat = parse_float(row["max_lat"])
        ndvi = parse_float(row["ndvi"])
        lst_c = parse_float(row["lst_c"])
        water_frac = parse_float(row.get("water_frac", ""))
        bare_frac = parse_float(row.get("bare_frac", ""))
        grass_frac = parse_float(row.get("grass_frac", ""))
        built_frac = parse_float(row.get("built_frac", ""))
        tree_frac = parse_float(row.get("tree_frac", ""))

        # Exclude water cells
        if water_frac > 0.35 or ndvi < 0.0:
            excluded_water += 1
            continue

        # Exact documented priority formula
        low_ndvi = 1.0 - clamp((ndvi - 0.05) / (0.30 - 0.05), 0.0, 1.0)
        high_lst = clamp((lst_c - 44.0) / (56.5 - 44.0), 0.0, 1.0)
        urban_exposure = clamp(built_frac / 0.90, 0.0, 1.0)
        priority_score = round(100.0 * (0.40 * low_ndvi + 0.35 * high_lst + 0.25 * urban_exposure))
        priority_level = classify_priority(priority_score)
        counts[priority_level] += 1

        # Determine bank side and distance to nearest Tigris water cell
        river_lng = interpolate_river_lng(lat, river_pts)
        side = "east" if lng >= river_lng else "west"
        dist_river_km = min(
            (haversine_km(lat, lng, wlat, wlng) for wlat, wlng in water_cells),
            default=5.0,
        )
        if dist_river_km <= 1.5 or water_frac >= 0.05:
            water_access = "high"
        elif dist_river_km <= 4.0:
            water_access = "medium"
        else:
            water_access = "low"

        species_ar, species_en = recommend_species(water_access, lst_c)
        notes_ar, notes_en = build_notes(
            priority_level, side, ndvi, lst_c, built_frac, tree_frac, water_access
        )

        # Clean readable ID & bilingual cell label
        safe_id = f"grid-{cell_id.replace(',', '-')}"
        grid_label = cell_id.replace(",", ", ")

        zone = {
            "id": safe_id,
            "name_ar": f"خلية شبكة الموصل ({grid_label})",
            "name_en": f"Mosul Grid Cell ({grid_label})",
            "side": side,
            "lat": round(lat, 6),
            "lng": round(lng, 6),
            "bounds": [
                [round(min_lat, 6), round(min_lng, 6)],
                [round(max_lat, 6), round(max_lng, 6)],
            ],
            "ndvi": round(ndvi, 4),
            "lst_c": round(lst_c, 2),
            "population_proximity": round(urban_exposure, 4),
            "built_frac": round(built_frac, 4),
            "bare_frac": round(bare_frac, 4),
            "grass_frac": round(grass_frac, 4),
            "tree_frac": round(tree_frac, 4),
            "water_frac": round(water_frac, 4),
            "water_access": water_access,
            "priority_score": priority_score,
            "priority_level": priority_level,
            "recommended_species_ar": species_ar,
            "recommended_species_en": species_en,
            "notes_ar": notes_ar,
            "notes_en": notes_en,
            "is_mock": False,
        }
        zones.append(zone)

        features.append(
            {
                "type": "Feature",
                "geometry": {
                    "type": "Polygon",
                    "coordinates": [
                        [
                            [round(min_lng, 6), round(min_lat, 6)],
                            [round(max_lng, 6), round(min_lat, 6)],
                            [round(max_lng, 6), round(max_lat, 6)],
                            [round(min_lng, 6), round(max_lat, 6)],
                            [round(min_lng, 6), round(min_lat, 6)],
                        ]
                    ],
                },
                "properties": {
                    "id": safe_id,
                    "system_index": cell_id,
                    "side": side,
                    "lat": round(lat, 6),
                    "lng": round(lng, 6),
                    "ndvi": round(ndvi, 4),
                    "lst_c": round(lst_c, 2),
                    "built_frac": round(built_frac, 4),
                    "bare_frac": round(bare_frac, 4),
                    "grass_frac": round(grass_frac, 4),
                    "tree_frac": round(tree_frac, 4),
                    "water_frac": round(water_frac, 4),
                    "low_ndvi_norm": round(low_ndvi, 4),
                    "high_lst_norm": round(high_lst, 4),
                    "urban_exposure_norm": round(urban_exposure, 4),
                    "dist_tigris_km": round(dist_river_km, 2),
                    "water_access": water_access,
                    "priority_score": priority_score,
                    "priority_level": priority_level,
                    "data_source": "GEE Summer 2026 (Sentinel-2 + Landsat 8/9 + ESA WorldCover v200)",
                },
            }
        )

    # Sort descending by priority_score then LST for consistent top-zone inspection
    zones.sort(key=lambda z: (z["priority_score"], z["lst_c"]), reverse=True)

    OUTPUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    with OUTPUT_JSON.open("w", encoding="utf-8") as f:
        json.dump(zones, f, ensure_ascii=False, separators=(",", ":"))

    geojson = {
        "type": "FeatureCollection",
        "name": "mosul_priority_grid_750m_2026",
        "metadata": {
            "source": "Google Earth Engine (Community Tier)",
            "period": "2026-06-01 to 2026-08-31",
            "crs": "EPSG:4326 (derived from 750m EPSG:32638 grid)",
            "total_raw_cells": len(raw_rows),
            "excluded_water_cells": excluded_water,
            "valid_cells": len(zones),
            "counts": counts,
            "formula": "round(100 * (0.40 * Low_NDVI + 0.35 * High_LST + 0.25 * Urban_Exposure))",
            "note": "WorldPop pop_sum was empty in the export; ESA WorldCover 10m built_frac is used as Urban_Exposure proxy.",
        },
        "features": features,
    }
    with OUTPUT_GEOJSON.open("w", encoding="utf-8") as f:
        json.dump(geojson, f, ensure_ascii=False, separators=(",", ":"))

    max_score = max(z["priority_score"] for z in zones)
    min_score = min(z["priority_score"] for z in zones)
    print(f"Total raw cells      : {len(raw_rows)}")
    print(f"Excluded water cells : {excluded_water}")
    print(f"Valid cells          : {len(zones)}")
    print(f"Critical (70-100)    : {counts['critical']}")
    print(f"Medium   (45-69)     : {counts['medium']}")
    print(f"Low      (0-44)      : {counts['low']}")
    print(f"Score range          : {min_score} - {max_score}")
    print(f"Top 3 cells:")
    for z in zones[:3]:
        print(
            f"  {z['id']}: score={z['priority_score']}, ndvi={z['ndvi']}, "
            f"lst={z['lst_c']}°C, built={z['built_frac']}, side={z['side']}, water={z['water_access']}"
        )
    print(f"Wrote {OUTPUT_JSON.relative_to(ROOT)} ({OUTPUT_JSON.stat().st_size} bytes)")
    print(f"Wrote {OUTPUT_GEOJSON.relative_to(ROOT)} ({OUTPUT_GEOJSON.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
