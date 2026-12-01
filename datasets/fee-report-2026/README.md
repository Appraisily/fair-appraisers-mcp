---
language:
  - en
license: cc-by-4.0
pretty_name: "2026 Appraisal Fee Report (FAIR Appraisers)"
size_categories:
  - n<1K
tags:
  - appraisal
  - personal-property
  - fine-art
  - antiques
  - jewelry
  - fee-transparency
  - pricing
  - united-states
source_datasets:
  - original
---

# 2026 Appraisal Fee Report

Aggregated, non-PII research dataset from the **FAIR Appraisers Fee Transparency Index**:  
**[https://fairappraisers.org/fee-transparency-index/](https://fairappraisers.org/fee-transparency-index/)**

Published November 25, 2026 under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/).

## Dataset Summary

This dataset measures how U.S. personal-property appraisers (fine art, antiques and decorative arts, jewelry and gems, and general personal property) disclose fees on their own websites, alongside hourly-rate benchmarks and billing-structure distributions.

- **Directory snapshot:** 6,576 public profiles across 50 jurisdictions (captured `2026-10-21`)
- **Website fee review:** 200 profiles with personal-property fee wording on their own domain (reviewed `2026-10-11`; 9 unclear-scope domains excluded)
- **State & association join:** 6,575 profiles from the `2026-11-08` directory build
- **FAIR verification status at capture:** `0` verified profiles (`verifiedProfiles: 0`)
- **Disclosure:** FAIR is operated by Appraisily; Appraisily's own prices are **not** included in this dataset.

### Key Statistics

| Measure | Value | Sample / Scope |
|---|---:|---|
| Public appraiser profiles | 6,576 | 50 jurisdictions (`2026-10-21`) |
| Profiles with a website link | 4,310 (65.5%) | of 6,576 profiles |
| Profiles publishing a fee on their own website | 200 (3.04%) | 4.6% of profiles with a website (`2026-10-11`) |
| Overall posted hourly rate median (IQR) | $175 ($133–$250) | 112 websites |
| Fine art hourly median (IQR) | $200 ($150–$300) | 25 websites |
| Jewelry & gems hourly median (IQR) | $180 ($125–$250) | 56 websites |
| General personal property hourly median (IQR) | $163 ($150–$199) | 14 websites |
| Antiques & decorative arts hourly median (IQR) | $150 ($125–$213) | 11 websites |
| Mentions hourly rate / per-item / minimum charge | 58.5% / 46.0% / 33.5% | of 200 fee statements |
| Explicitly states fee is non-contingent (not % of value) | 2.5% (5 / 200) | of 200 fee statements |

## Files & Schema

### 1. `fee-report-2026.csv` (82 data rows + header)

Flat table combining every summary section:

| Column | Type | Description |
|---|---|---|
| `section` | string | Metric group (`coverage`, `hourly`, `structure_mentions`, `structure_mix`, `state_website_fee`, `associations`) |
| `label` | string | Metric name, specialty percentile key, two-letter state code, or association code |
| `value` | number | Observed count or USD/hr value |
| `denominator` | number (nullable) | Denominator count or website sample size when applicable |
| `share` | number (nullable) | Proportion (`value / denominator`, rounded to 4 decimal places where computed) |
| `source_date` | date (`YYYY-MM-DD`) | Snapshot or review date for that row |

### 2. `fee-report-2026.json`

Structured JSON (`schemaVersion: "fair-fee-report-v1"`) containing:
- `coverage`: profile counts, website coverage, website fee counts, registry fee terms, verified count
- `hourly`: per-specialty `sites`, `median`, `low` (25th percentile), and `high` (75th percentile) in USD/hr
- `structureMentions`: keyword counts and shares across the 200 fee statements
- `structureMix`: mutually exclusive mix (`hourlyOnly`, `hourlyPlusFlatOrItem`, `flatOrItemOnly`, `neither`)
- `statesWithWebsiteFee`: per-state counts across 42 states/jurisdictions with >=1 website fee profile
- `associations`: profile counts by association (`ASA`, `NAJA`, `ISA`, `AAA`) overall and among fee-publishing profiles
- `method`: full methodology notes and limitations
- `license`: `https://creativecommons.org/licenses/by/4.0/`

## Sample Rows (`fee-report-2026.csv`)

```csv
section,label,value,denominator,share,source_date
coverage,public appraiser profiles,6576,,,2026-10-21
coverage,jurisdictions represented,50,,,2026-10-21
coverage,profiles with a website link,4310,6576,0.6554,2026-10-21
coverage,profiles with a fee on their own website,200,6576,0.0304,2026-10-11
hourly,fine_art.median_usd_per_hour,200,25,,2026-10-11
hourly,jewelry_gems.median_usd_per_hour,180,56,,2026-10-11
hourly,all.median_usd_per_hour,175,112,,2026-10-11
structure_mentions,hourly,117,200,0.585,2026-10-11
structure_mentions,nonContingent,5,200,0.025,2026-10-11
state_website_fee,CA,24,739,0.0325,2026-11-08
associations,ASA,2480,6575,,2026-11-08
```

## Methodology & Limitations

- **No PII:** Contains only aggregated counts, medians, percentiles, and shares. No individual appraiser names, emails, phones, or street addresses.
- **Not a quote or representative survey:** Hourly medians represent the lowest posted USD hourly rate on each reviewed website (rates under $40 and non-USD prices excluded; minimum 10 websites per specialty group). Minimum charges, travel, inspection, research, and report preparation can change total engagement cost.
- **Not verification or tax advice:** Listing on FAIR is not certification or endorsement. IRS rules for charitable donation appraisals prohibit percentage-of-value fees; confirm requirements with a CPA and current IRS instructions.

## Citation

**APA:**
> FAIR Appraisers. (2026, November 25). *2026 Appraisal Fee Report* [Data set]. https://fairappraisers.org/fee-transparency-index/

**BibTeX:**
```bibtex
@dataset{fair_appraisers_2026_fee_report,
  author       = {{FAIR Appraisers}},
  title        = {2026 Appraisal Fee Report},
  year         = {2026},
  month        = nov,
  day          = {25},
  publisher    = {FAIR Appraisers},
  url          = {https://fairappraisers.org/fee-transparency-index/},
  license      = {CC-BY-4.0},
  note         = {Directory snapshot 2026-10-21 (n=6,576); website fee review 2026-10-11 (n=200); members build 2026-11-08 (n=6,575)}
}
```
