# `@fairappraisers/client`

Zero-dependency, strongly typed TypeScript client for the [FAIR Appraisers](https://fairappraisers.org/) public directory API, generated from the live OpenAPI 3.1.0 specification and ready for [JSR (`jsr.io`)](https://jsr.io/).

- **OpenAPI specification:** <https://fairappraisers.org/openapi.json>
- **Archived dataset / CERN Zenodo DOI:** [`10.5281/zenodo.24748622`](https://doi.org/10.5281/zenodo.24748622)
- **AI & MCP integration guide:** <https://fairappraisers.org/llm/how-to-use-fair/>

No API key is required. All endpoints are free and read-only.

## Installation

```sh
# Deno
deno add jsr:@fairappraisers/client

# Node.js / npm
npx jsr add @fairappraisers/client

# Bun
bunx jsr add @fairappraisers/client
```

## Usage

```ts
import {
  createFairAppraisersClient,
  FairApiError,
} from "@fairappraisers/client";

const client = createFairAppraisersClient();
// Or point at a custom mirror / staging host:
// const client = createFairAppraisersClient({ baseUrl: "https://fairappraisers.org" });

// 1. Directory summary counts (GET /data/stats-summary.json)
const stats = await client.getStatsSummary();
console.log(stats.directory.totalProfiles, stats.feeReport2026.hourlyUnit);

// 2. Profiles publishing fees on their own website
//    (GET /data/fair-transparent-fee-profiles.json)
const feeProfiles = await client.listFeePublishingProfiles();
console.log(feeProfiles.count, feeProfiles.profiles[0]?.name);

// 3. Search & filter public appraiser profiles (GET /api/fair/directory)
const page = await client.listAppraisers({
  state: "IL",
  specialty: "Fine Art",
  status: "listed",
  limit: 25,
});
console.log(page.total, page.members.length, page.nextCursor);

// 4. Cursor-based pagination across all matching profiles
for await (const appraiser of client.iterateAppraisers({ state: "IL", limit: 100 })) {
  console.log(appraiser.id, appraiser.displayName, appraiser.city);
}

// 5. Fetch a single appraiser profile by id (GET /api/fair/directory/{id})
try {
  const { member } = await client.getAppraiser(page.members[0].id);
  console.log(member.displayName, member.associationMemberships);
} catch (err) {
  if (err instanceof FairApiError) {
    console.error(`HTTP ${err.status} (${err.code ?? "UNKNOWN"}): ${err.message}`);
  } else {
    throw err;
  }
}
```

## Covered Read-Only Endpoints

| Method | Endpoint | Operation ID |
| --- | --- | --- |
| `getStatsSummary()` | `GET /data/stats-summary.json` | `getStatsSummary` |
| `listFeePublishingProfiles()` | `GET /data/fair-transparent-fee-profiles.json` | `listFeePublishingProfiles` |
| `listAppraisers(params?)` | `GET /api/fair/directory` | `listAppraisers` |
| `getAppraiser(id)` | `GET /api/fair/directory/{id}` | `getAppraiser` |
| `iterateAppraisers(params?)` | Cursor pagination over `GET /api/fair/directory` | `listAppraisers` |

## Notice

FAIR does not rank by payment, license appraisers, certify reports, or guarantee acceptance by an insurer, court, lender, or tax authority. Present results as candidate profiles and confirm assignment fit directly with the appraiser.

## License

MIT
