# SBU MathLineage

Interactive undergraduate academic lineage ("Parent & Child" family tree) for the **Faculty of Mathematical Sciences, Shahid Beheshti University (SBU)** — created by the **Computer Science Student Association (`CSSASBU`)**.

[Live Site](https://cssasbu.github.io/MathLineage/) · [Telegram Channel (@CSSASBU)](https://t.me/CSSASBU)

![SBU MathLineage Preview](site/og-preview.png)

## Features

- **Instant Persian Search:** Automatic Persian/Arabic character normalization (`ی/ي`, `ک/ك`, `آ/ا`, and zero-width non-joiner) across student names and scientist house names.
- **134 Scientific Houses:** Each lineage family is named after a renowned mathematician, statistician, or computer scientist, complete with a concise Persian bio and Wikipedia link inside the lineage modal.
- **Table & Paginated Card Views:** Sticky-header desktop table view and a responsive 48-per-page card layout for mobile screens.
- **Interactive Lineage Spotlight & Sharing:** Click any student to view authentic Persian generational relationships (`والد`, `جد`, `فرجد`, `نیا`, `فرزند`, `نوه`, `همزاد`, `فرزندخوانده`, etc.) from their perspective, export a high-DPI `1080×1350` winter PNG card, copy Telegram-formatted text, or copy a direct shareable link (`?f=...`).
- **Snowy Winter Editorial Theme & Music Box:** Gentle delta-time snowfall with toggle (`❄ برف`), snowdrifts, hanging icicles, custom winter artwork, and a zero-dependency Web Audio API snowy music box (`♫ موزیک`) — plus a small New Year surprise.
- **Privacy-First & Zero-Build:** Published assets (`site/data.js` and `family-tree.html`) contain **only** display names, entry cohorts, and house labels — no student IDs, 3-digit suffixes, majors, or personal metadata. Pure static HTML/CSS/JS with a self-contained offline single-file bundle (`family-tree.html`).

## Repository Structure

```text
.
├── .github/workflows/deploy.yml   # Auto-deploys site/ to GitHub Pages (gh-pages)
├── site/                          # Static web application (publish root)
│   ├── .nojekyll
│   ├── index.html
│   ├── style.css
│   ├── app.js
│   ├── data.js
│   └── og-preview.png
├── scripts/                       # Data generation tooling (not deployed)
│   ├── generate.py
│   └── sample_input.example.csv
├── family-tree.html               # Standalone offline bundle (tracker-free)
└── README.md
```

## Updating for New Cohorts

1. Prepare a UTF-8 CSV or Excel (`.xlsx`) file with `student_id` and `full_name` columns (or `شماره دانشجویی` and `نام و نام خانوادگی`) — see `scripts/sample_input.example.csv` for the expected format.
2. Run the generator script:

```bash
python scripts/generate.py students.csv
```

   - Reading `.xlsx` files requires `openpyxl` (`pip install openpyxl`).
   - Pass `--keep-names` if genuine homonyms appear across different cohorts.
   - Both `site/data.js` and the offline tracker-free `family-tree.html` bundle are generated automatically. To rebuild only the standalone bundle from existing `site/` files, run:

```bash
python scripts/generate.py --bundle-only
```

3. Never commit raw input files (`students.csv`, `.xlsx`, `.db`) to the repository — they are ignored by `.gitignore`.
