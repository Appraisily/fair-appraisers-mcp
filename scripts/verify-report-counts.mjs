#!/usr/bin/env node
// Reproducible verifier for FAIR 2026 Appraisal Fee Report (CC BY 4.0, DOI: 10.5281/zenodo.24748622)
const URL = process.env.FAIR_FEE_REPORT_URL || 'https://fairappraisers.org/fee-transparency-index/fee-report-2026.json';
const res = await fetch(URL, { headers: { 'User-Agent': 'fair-verify-report-counts/1.0' } });
if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${URL}`);
const data = await res.json();
const share = Number((data.coverage.profilesWithWebsiteFee / data.coverage.totalProfiles).toFixed(4));
if (share !== data.coverage.websiteFeeShareOfAll) {
  throw new Error(`Share mismatch: ${share} !== ${data.coverage.websiteFeeShareOfAll}`);
}
console.log(JSON.stringify({
  ok: true,
  totalProfiles: data.coverage.totalProfiles,
  profilesWithWebsiteFee: data.coverage.profilesWithWebsiteFee,
  websiteFeeShareOfAll: data.coverage.websiteFeeShareOfAll,
  fineArtMedianUsdHr: data.hourly.groups.find((g) => g.key === 'fine_art')?.median,
  allCombinedMedianUsdHr: data.hourly.groups.find((g) => g.key === 'all')?.median,
}, null, 2));
