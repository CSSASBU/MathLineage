#!/usr/bin/env python3
"""
SBU MathLineage — Data Generator

Reads a CSV or Excel (.xlsx) file containing student IDs and full names,
filters out duplicate internal-transfer/minor records across cohorts, matches
students into families by the last 3 digits of their student ID, distributes
single-cohort orphans deterministically into empty slots first (and evenly
as co-members when full), and writes a privacy-safe `data.js` containing
ONLY names, entry cohorts, and sequential family row numbers.

No student IDs, 3-digit suffixes, or personal metadata are ever written to
the output file.
"""

from __future__ import annotations

import argparse
import csv
import json
import random
import re
import sys
from collections import defaultdict
from pathlib import Path
from typing import Dict, List, Optional, Sequence, Tuple

PERSIAN_DIGITS = str.maketrans("۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩", "01234567890123456789")
BSC_MATH_RE = re.compile(r"^(9\d|40\d|41\d)222(\d{3})$")
BSC_GENERIC_RE = re.compile(r"^(9\d|40\d|41\d)(?!4)\d{3}(\d{3})$")

ID_COL_CANDIDATES = {
    "student_id",
    "id",
    "sid",
    "شماره دانشجویی",
    "شماره_دانشجویی",
}
NAME_COL_CANDIDATES = {
    "full_name",
    "name",
    "نام و نام خانوادگی",
    "نام_و_نام_خانوادگی",
    "نام",
}
COURSES_COL_CANDIDATES = {
    "course_count",
    "courses",
    "تعداد درس",
    "تعداد_درس",
}

HOUSE_NAMES = [
    "اویلر", "گاوس", "تورینگ", "ریمان", "نیوتن", "اقلیدس", "فرما", "فیبوناچی",
    "کوشی", "فوریه", "لاپلاس", "شانون", "دیکسترا", "نوتر", "لاولیس", "بیز",
    "کلموگروف", "هیلبرت", "پوانکاره", "گالوا", "گودل", "فون نویمان", "رامانوجان", "کنوث",
    "اردوش", "لاگرانژ", "لایبنیتس", "دکارت", "پاسکال", "ارشمیدس", "فیثاغورس", "کانتور",
    "مارکوف", "پواسون", "برنولی", "چبیشف", "یاکوبی", "لژاندر", "دیریکله", "ددکیند",
    "وایرشتراس", "لبگ", "باناخ", "مندل‌بروت", "موبیوس", "تالس", "بول", "چرچ",
    "هاپر", "توروالدز", "ریچی", "لامپورت", "تارژان", "کوک", "کارپ", "ریوست",
    "شامیر", "آدلمن", "دیفی", "هلمن", "کالمن", "نش", "بلمن", "دانتزیگ",
    "پیرسون", "فیشر", "نیمن", "توکی", "والد", "مکلورن", "تیلور", "رول",
    "هوپیتال", "کرامر", "کیلی", "همیلتون", "گراسمان", "وایل", "گروتندیک", "آتیا",
    "میلنور", "تائو", "پرلمان", "وایلز", "کووالفسکایا", "ژرمن", "هیپاتیا", "ببج",
    "پیکار", "لیوویل", "بسل", "هرمیت", "تورستون", "مورس", "مینکوفسکی", "کرونکر",
    "آبل", "سوبولف", "لورنتس", "استوکس", "گرین", "سلبرگ", "توران", "رمزی",
    "پولیا", "استرلینگ", "مواور", "راسل", "فرگه", "تارسکی", "کلینی", "باکوس",
    "ویرت", "هوار", "مک‌کارتی", "مینسکی", "هینتون", "بنجیو", "لکان", "واپنیک",
    "افرون", "کاکس", "هافمن", "لمپل", "فلوید", "وارشال", "پریم", "کروسکال",
    "هاردی", "ایتو", "هاوسدورف", "کلاین", "هویگنس", "کاردانو",
]


def normalize_digits(value: str) -> str:
    return (value or "").translate(PERSIAN_DIGITS).strip()


def clean_header(header: str) -> str:
    text = (header or "").replace("\ufeff", "").replace("ي", "ی").replace("ك", "ک")
    return re.sub(r"\s+", " ", text).strip().lower()


def display_name(name: str) -> str:
    text = (name or "").replace("ي", "ی").replace("ك", "ک")
    return re.sub(r"\s+", " ", text).strip()


def strict_norm_name(name: str) -> str:
    text = (
        (name or "")
        .replace("ي", "ی")
        .replace("ك", "ک")
        .replace("ئ", "ی")
        .replace("آ", "ا")
        .replace("أ", "ا")
        .replace("إ", "ا")
        .replace("ة", "ه")
        .replace("\u200c", " ")
    )
    text = re.sub(r"[\u064b-\u065f\u0670]", "", text)
    return re.sub(r"\s+", " ", text).strip()


def cohort_num(cohort: str) -> int:
    return int("13" + cohort) if len(cohort) == 2 else int("14" + cohort)


def detect_columns(headers: Sequence[str]) -> Tuple[int, int, Optional[int]]:
    cleaned = [clean_header(h) for h in headers]
    id_idx = next((i for i, h in enumerate(cleaned) if h in ID_COL_CANDIDATES), None)
    name_idx = next((i for i, h in enumerate(cleaned) if h in NAME_COL_CANDIDATES), None)
    courses_idx = next((i for i, h in enumerate(cleaned) if h in COURSES_COL_CANDIDATES), None)

    if id_idx is None or name_idx is None:
        raise ValueError(
            f"Could not detect required ID/name columns from headers: {list(headers)}. "
            "Expected e.g. student_id, full_name (or شماره دانشجویی, نام و نام خانوادگی)."
        )
    return id_idx, name_idx, courses_idx


def read_rows(input_path: Path) -> Tuple[List[str], List[List[str]]]:
    ext = input_path.suffix.lower()
    if ext == ".csv":
        with input_path.open("r", encoding="utf-8-sig", newline="") as f:
            reader = list(csv.reader(f))
        if not reader:
            raise ValueError("Input CSV file is empty.")
        return reader[0], reader[1:]
    if ext in {".xlsx", ".xlsm"}:
        try:
            import openpyxl  # type: ignore
        except ImportError as exc:
            raise RuntimeError(
                "Reading .xlsx files requires openpyxl. Install it with: pip install openpyxl"
            ) from exc
        wb = openpyxl.load_workbook(input_path, read_only=True, data_only=True)
        ws = wb.active
        all_rows = [
            ["" if cell is None else str(cell) for cell in row]
            for row in ws.iter_rows(values_only=True)
        ]
        wb.close()
        if not all_rows:
            raise ValueError("Input Excel file is empty.")
        return all_rows[0], all_rows[1:]
    raise ValueError(f"Unsupported input format: {ext}. Use .csv or .xlsx.")


def parse_records(
    headers: List[str], raw_rows: List[List[str]]
) -> Tuple[List[dict], int, bool]:
    id_idx, name_idx, courses_idx = detect_columns(headers)
    has_courses = courses_idx is not None

    extracted: List[Tuple[str, str, Optional[int]]] = []
    for row in raw_rows:
        if len(row) <= max(id_idx, name_idx):
            continue
        sid = re.sub(r"\D", "", normalize_digits(row[id_idx]))
        name = display_name(row[name_idx])
        if not sid or not name:
            continue
        course_count: Optional[int] = None
        if courses_idx is not None and courses_idx < len(row):
            raw_c = normalize_digits(str(row[courses_idx]))
            if raw_c != "":
                try:
                    course_count = int(float(raw_c))
                except ValueError:
                    course_count = None
        extracted.append((sid, name, course_count))

    # Prefer strict Math BSc pattern (faculty code 22, degree code 2); fall back to generic BSc.
    math_matches = sum(1 for sid, _, _ in extracted if BSC_MATH_RE.match(sid))
    pattern = BSC_MATH_RE if math_matches > 0 else BSC_GENERIC_RE

    records: List[dict] = []
    skipped = 0
    seen_sids = set()
    for sid, name, course_count in extracted:
        m = pattern.match(sid)
        if not m or sid in seen_sids:
            skipped += 1
            continue
        seen_sids.add(sid)
        records.append(
            {
                "cohort": m.group(1),
                "suffix": m.group(2),
                "name": name,
                "norm": strict_norm_name(name),
                "courses": course_count,
            }
        )

    return records, skipped, has_courses


def deduplicate_records(
    records: List[dict],
    has_courses: bool,
    keep_names: set[str],
    disable_dedupe: bool,
) -> Tuple[List[dict], List[Tuple[str, str, Optional[int], str]]]:
    if disable_dedupe:
        return list(records), []

    by_norm: Dict[str, List[dict]] = defaultdict(list)
    for rec in records:
        by_norm[rec["norm"]].append(rec)

    kept: List[dict] = []
    dropped: List[Tuple[str, str, Optional[int], str]] = []

    for norm_key, group in by_norm.items():
        group.sort(key=lambda r: (cohort_num(r["cohort"]), r["suffix"]))
        kept.append(group[0])
        if len(group) == 1:
            continue

        for newer in group[1:]:
            if has_courses and newer["courses"] is not None:
                if newer["courses"] <= 3:
                    dropped.append((newer["name"], newer["cohort"], newer["courses"], group[0]["cohort"]))
                else:
                    kept.append(newer)
            else:
                if norm_key in keep_names:
                    kept.append(newer)
                else:
                    dropped.append((newer["name"], newer["cohort"], newer["courses"], group[0]["cohort"]))
                    print(
                        f"  [WARNING] Dropped newer duplicate name without course_count: "
                        f"{newer['name']} ({newer['cohort']}, older in {group[0]['cohort']}). "
                        f"Pass --keep-names if this is a different person.",
                        file=sys.stderr,
                    )

    return kept, dropped


def build_families(
    records: List[dict], seed: int
) -> Tuple[List[dict], List[str], Dict[str, int]]:
    rng = random.Random(seed)
    cohorts_asc = sorted({r["cohort"] for r in records}, key=cohort_num)

    raw_families: Dict[str, Dict[str, List[str]]] = defaultdict(lambda: defaultdict(list))
    for rec in records:
        raw_families[rec["suffix"]][rec["cohort"]].append(rec["name"])

    multi_sufs = sorted(s for s, cmap in raw_families.items() if len(cmap) >= 2)
    single_sufs = sorted(
        (s for s, cmap in raw_families.items() if len(cmap) == 1),
        key=lambda s: (cohort_num(next(iter(raw_families[s].keys()))), s),
    )

    # Edge case: tiny test inputs where every suffix has only one cohort.
    if not multi_sufs and single_sufs:
        multi_sufs = [single_sufs.pop(0)]

    working: Dict[str, Dict[str, List[str]]] = {
        s: {c: list(names) for c, names in raw_families[s].items()} for s in multi_sufs
    }
    placed_map: Dict[str, Dict[str, List[str]]] = defaultdict(lambda: defaultdict(list))

    stats = {
        "initial_multi_families": len(multi_sufs),
        "orphan_suffixes": len(single_sufs),
        "empty_slot_placements": 0,
        "co_member_placements": 0,
    }

    for suf in single_sufs:
        orphan_cohort = next(iter(raw_families[suf].keys()))
        orphan_names = list(raw_families[suf][orphan_cohort])
        c_num = cohort_num(orphan_cohort)

        for member_name in orphan_names:
            # Priority 1: Empty slot in orphan_cohort within a multi-cohort family
            # that has at least one older ancestor.
            empty_with_older = [
                s
                for s, cmap in working.items()
                if orphan_cohort not in cmap
                and any(cohort_num(oc) < c_num for oc in cmap)
            ]
            if empty_with_older:
                rng.shuffle(empty_with_older)
                target = empty_with_older[0]
                working[target][orphan_cohort] = [member_name]
                placed_map[target][orphan_cohort].append(member_name)
                stats["empty_slot_placements"] += 1
                continue

            # Priority 1b: Fallback to any multi-cohort family with an empty slot.
            empty_any = [s for s, cmap in working.items() if orphan_cohort not in cmap]
            if empty_any:
                rng.shuffle(empty_any)
                target = empty_any[0]
                working[target][orphan_cohort] = [member_name]
                placed_map[target][orphan_cohort].append(member_name)
                stats["empty_slot_placements"] += 1
                continue

            # Priority 2: Distribute evenly across multi-cohort families with older ancestor,
            # preferring the minimum current member count in that cohort.
            candidates = [
                s
                for s, cmap in working.items()
                if any(cohort_num(oc) < c_num for oc in cmap)
            ]
            if not candidates:
                candidates = list(working.keys())
            min_count = min(len(working[s].get(orphan_cohort, [])) for s in candidates)
            least_full = [
                s for s in candidates if len(working[s].get(orphan_cohort, [])) == min_count
            ]
            rng.shuffle(least_full)
            target = least_full[0]
            working[target].setdefault(orphan_cohort, []).append(member_name)
            placed_map[target][orphan_cohort].append(member_name)
            stats["co_member_placements"] += 1

    # Sort families without any correlation to student IDs / suffixes:
    # 1. Deepest lineage first
    # 2. Newest active generation first
    # 3. Alphabetical tie-breaker on the newest cohort's first name
    final_list: List[dict] = []
    for suf, cmap in working.items():
        cleaned_members: Dict[str, List[str]] = {}
        for c in sorted(cmap.keys(), key=cohort_num, reverse=True):
            cleaned_members[c] = sorted(cmap[c])
        cleaned_placed: Dict[str, List[str]] = {}
        if suf in placed_map:
            for c in sorted(placed_map[suf].keys(), key=cohort_num, reverse=True):
                cleaned_placed[c] = sorted(placed_map[suf][c])
        newest_c = max(cleaned_members.keys(), key=cohort_num)
        entry = {
            "members": cleaned_members,
            "_depth": len(cleaned_members),
            "_newest_num": cohort_num(newest_c),
            "_tie": cleaned_members[newest_c][0],
        }
        if cleaned_placed:
            entry["placed"] = cleaned_placed
        final_list.append(entry)

    final_list.sort(key=lambda item: (-item["_depth"], -item["_newest_num"], item["_tie"]))

    sanitized_families: List[dict] = []
    for idx, item in enumerate(final_list, start=1):
        house_name = HOUSE_NAMES[idx - 1] if idx - 1 < len(HOUSE_NAMES) else f"خانواده {idx}"
        fam_obj = {"id": idx, "name": house_name, "members": item["members"]}
        if "placed" in item:
            fam_obj["placed"] = item["placed"]
        sanitized_families.append(fam_obj)

    cohorts_desc = list(reversed(cohorts_asc))
    return sanitized_families, cohorts_desc, stats


def build_payload(families: List[dict], cohorts_desc: List[str]) -> dict:
    cohort_counts: Dict[str, int] = {c: 0 for c in cohorts_desc}
    total_students = 0
    max_generations = 0
    max_per_cell = 0

    for fam in families:
        members = fam["members"]
        max_generations = max(max_generations, len(members))
        for c, names in members.items():
            cohort_counts[c] = cohort_counts.get(c, 0) + len(names)
            total_students += len(names)
            max_per_cell = max(max_per_cell, len(names))

    return {
        "meta": {
            "title": "درخت خانوادگی دانشکده علوم ریاضی",
            "subtitle": "دانشگاه شهید بهشتی · دوره کارشناسی",
            "cohorts": cohorts_desc,
            "totalStudents": total_students,
            "totalFamilies": len(families),
            "maxGenerations": max_generations,
            "cohortCounts": cohort_counts,
        },
        "families": families,
    }, max_per_cell


def write_data_js(output_path: Path, payload: dict) -> None:
    banner = (
        "// SBU MathLineage — Sanitized Lineage Data\n"
        "// Generated by generate.py — contains ONLY display names, entry cohorts, and row numbers.\n"
        "// No student IDs, suffixes, or personal metadata are included.\n"
    )
    json_str = json.dumps(payload, ensure_ascii=False, indent=2)
    output_path.write_text(f"{banner}window.MATH_LINEAGE_DATA = {json_str};\n", encoding="utf-8")


def load_data_js(data_js_path: Path) -> dict:
    if not data_js_path.exists():
        raise FileNotFoundError(f"data.js not found: {data_js_path}")
    text = data_js_path.read_text(encoding="utf-8")
    m = re.search(r"window\.MATH_LINEAGE_DATA\s*=\s*(\{.*\})\s*;?\s*$", text, re.S)
    if not m:
        raise ValueError(f"Could not parse window.MATH_LINEAGE_DATA from {data_js_path}")
    return json.loads(m.group(1))


def build_single_file_html(base_dir: Path, payload: dict, output_html: Path) -> int:
    html = (base_dir / "index.html").read_text(encoding="utf-8")
    css = (base_dir / "style.css").read_text(encoding="utf-8")
    js = (base_dir / "app.js").read_text(encoding="utf-8")

    # Keep the offline single-file bundle completely free of external analytics beacons.
    html = re.sub(
        r"\s*<script[^>]*static\.cloudflareinsights\.com/beacon\.min\.js[^>]*></script>",
        "",
        html,
        flags=re.S,
    )

    css_tag = '<link rel="stylesheet" href="style.css">'
    data_tag = '<script src="data.js"></script>'
    app_tag = '<script src="app.js"></script>'

    for tag in (css_tag, data_tag, app_tag):
        if tag not in html:
            raise ValueError(f"Expected tag not found in index.html: {tag}")

    compact_json = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    safe_css = css.replace("</style", "<\\/style")
    safe_js = js.replace("</script", "<\\/script")

    bundled = (
        html.replace(css_tag, f"<style>\n{safe_css}\n</style>", 1)
        .replace(data_tag, f"<script>window.MATH_LINEAGE_DATA={compact_json};</script>", 1)
        .replace(app_tag, f"<script>\n{safe_js}\n</script>", 1)
    )

    output_html.write_text(bundled, encoding="utf-8")
    return output_html.stat().st_size


def main(argv: Optional[Sequence[str]] = None) -> int:
    root_dir = Path(__file__).resolve().parent.parent
    site_dir = root_dir / "site"
    parser = argparse.ArgumentParser(
        description="Generate privacy-safe site/data.js (and optional standalone family-tree.html) for SBU MathLineage."
    )
    parser.add_argument(
        "input_file",
        type=Path,
        nargs="?",
        default=None,
        help="Path to input .csv or .xlsx file (omit when using --bundle-only)",
    )
    parser.add_argument(
        "-o",
        "--output",
        type=Path,
        default=site_dir / "data.js",
        help="Output JS file path (default: site/data.js)",
    )
    parser.add_argument(
        "--bundle",
        type=Path,
        default=root_dir / "family-tree.html",
        help="Standalone single-file HTML output path (default: family-tree.html at repo root)",
    )
    parser.add_argument(
        "--no-bundle",
        action="store_true",
        help="Skip generating the standalone single-file HTML bundle",
    )
    parser.add_argument(
        "--bundle-only",
        action="store_true",
        help="Rebuild family-tree.html directly from existing data.js, index.html, style.css, and app.js",
    )
    parser.add_argument(
        "--seed",
        type=int,
        default=1405,
        help="Deterministic random seed for orphan placement (default: 1405)",
    )
    parser.add_argument(
        "--keep-names",
        type=str,
        default="",
        help="Comma-separated names of genuine homonyms to keep when course_count is absent",
    )
    parser.add_argument(
        "--no-dedupe",
        action="store_true",
        help="Disable cross-cohort duplicate name filtering",
    )
    args = parser.parse_args(argv)

    if args.bundle_only:
        payload = load_data_js(args.output)
        size_bytes = build_single_file_html(site_dir, payload, args.bundle)
        print(f"Standalone bundle written to : {args.bundle} ({size_bytes / 1024:.1f} KB)")
        return 0

    if args.input_file is None:
        parser.error("input_file is required unless --bundle-only is specified.")

    if not args.input_file.exists():
        print(f"Error: Input file not found: {args.input_file}", file=sys.stderr)
        return 1

    keep_names = {
        strict_norm_name(n) for n in args.keep_names.split(",") if n.strip()
    }

    headers, raw_rows = read_rows(args.input_file)
    records, skipped, has_courses = parse_records(headers, raw_rows)
    if not records:
        print("Error: No valid undergraduate records found in input.", file=sys.stderr)
        return 1

    kept, dropped = deduplicate_records(records, has_courses, keep_names, args.no_dedupe)
    families, cohorts_desc, stats = build_families(kept, args.seed)
    payload, max_per_cell = build_payload(families, cohorts_desc)
    write_data_js(args.output, payload)

    bundle_info = None
    if not args.no_bundle:
        bundle_size = build_single_file_html(site_dir, payload, args.bundle)
        bundle_info = (args.bundle, bundle_size)

    meta = payload["meta"]
    print("=== SBU MathLineage Generation Summary ===")
    print(f"Raw valid records     : {len(records)} (skipped rows: {skipped})")
    print(f"Dropped duplicates    : {len(dropped)}")
    for d_name, d_cohort, d_courses, older_c in dropped:
        c_info = f", courses={d_courses}" if d_courses is not None else ""
        print(f"  - {d_name} (newer: {d_cohort}{c_info}; kept: {older_c})")
    print(f"Final students        : {meta['totalStudents']}")
    print(f"Total families        : {meta['totalFamilies']} (multi-cohort initial: {stats['initial_multi_families']})")
    print(f"Empty-slot placements : {stats['empty_slot_placements']}")
    print(f"Co-member placements  : {stats['co_member_placements']}")
    print(f"Max members per cell  : {max_per_cell}")
    print(f"Longest lineage       : {meta['maxGenerations']} generations")
    print(f"Cohorts               : {', '.join(meta['cohorts'])}")
    print(f"Output written to     : {args.output}")
    if bundle_info is not None:
        print(f"Standalone bundle     : {bundle_info[0]} ({bundle_info[1] / 1024:.1f} KB)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
