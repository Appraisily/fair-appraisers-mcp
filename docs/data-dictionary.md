# Data Dictionary — 2026 U.S. Appraisal Fee Report (`CC BY 4.0`)

- **Canonical URL:** https://fairappraisers.org/fee-transparency-index/
- **Permanent CERN/Zenodo DOI:** https://doi.org/10.5281/zenodo.24748622
- **JSON Source:** `https://fairappraisers.org/fee-transparency-index/fee-report-2026.json`
- **CSV Source:** `https://fairappraisers.org/fee-transparency-index/fee-report-2026.csv`

| Field / Section | Type | Definition |
|---|---|---|
| `coverage.totalProfiles` | integer | Public U.S. personal-property appraiser profiles in the directory snapshot (`6,576`) |
| `coverage.profilesWithWebsite` | integer | Profiles listing an active website (`4,310`, `65.54%`) |
| `coverage.profilesWithWebsiteFee` | integer | Websites publishing reviewable personal-property fee terms (`200`, `3.04%` of all) |
| `hourly.groups[].median` | integer (USD/hr) | Median of each website's lowest posted USD hourly rate (`<$40/hr` excluded, `n >= 10` per group) |
| `hourly.groups[].low` / `high` | integer (USD/hr) | 25th and 75th percentile interquartile range (linear interpolation) |
| `structureMentions.rows[]` | object | Keyword counts across the `200` quoted fee statements (hourly, per-item, minimum, flat, online, non-contingent) |
| `statesWithWebsiteFee.rows[]` | object | State-level profile count, website-fee count, and disclosure share |
| `associations.organizations[]` | object | Association profile counts (`ASA`, `NAJA`, `ISA`, `AAA`) overall and among fee-publishing websites |
