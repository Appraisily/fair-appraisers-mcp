# FAIR Appraisers MCP Server

Public, read-only [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) connector for discovering U.S. personal-property appraiser candidate profiles from the [FAIR Appraisers](https://fairappraisers.org/) public registry.

- **Hosted Remote Endpoint (Streamable HTTP, No Auth):** `https://mcp.fairappraisers.org/mcp`
- **Documentation & Setup Guide:** [https://fairappraisers.org/mcp/](https://fairappraisers.org/mcp/)
- **Official MCP Registry Namespace:** `org.fairappraisers/mcp`
- **Machine Discovery:** [https://fairappraisers.org/.well-known/mcp.json](https://fairappraisers.org/.well-known/mcp.json) · [https://mcp.fairappraisers.org/.well-known/mcp.json](https://mcp.fairappraisers.org/.well-known/mcp.json)
- **Health Check:** [https://mcp.fairappraisers.org/health](https://mcp.fairappraisers.org/health)
- **Public REST OpenAPI Spec:** [https://fairappraisers.org/openapi.json](https://fairappraisers.org/openapi.json)
- **Glama MCP Server & Live Connector (TDQS A · 4.3/5.0):** [Server](https://glama.ai/mcp/servers/Appraisily/fair-appraisers-mcp) · [Hosted Connector](https://glama.ai/mcp/connectors/org.fairappraisers/mcp) [![FAIR Appraisers MCP server](https://glama.ai/mcp/servers/Appraisily/fair-appraisers-mcp/badges/score.svg)](https://glama.ai/mcp/servers/Appraisily/fair-appraisers-mcp)
- **GitHub Pages Mirror:** [https://appraisily.github.io/fair-appraisers-mcp/](https://appraisily.github.io/fair-appraisers-mcp/)

## Overview

The FAIR Appraisers MCP server gives AI assistants read-only access to public directory profiles across the United States (fine art, antiques, jewelry, collectibles, and general personal property), compiled from public association records (ASA, ISA, NAJA), public listings, and appraisers' own websites.

- **Read-only & auth-free:** No API key or account is required to query the public endpoint.
- **No paid ranking:** FAIR does not rank appraisers by payment.
- **Boundary:** FAIR surfaces candidate public registry profiles and comparison signals. It does not appraise items, certify appraisers or reports, or guarantee acceptance by an insurer, court, lender, or tax authority.

## Connect via Remote MCP

Point any MCP client that supports Streamable HTTP to:

```text
https://mcp.fairappraisers.org/mcp
```

Example client configuration:

```json
{
  "mcpServers": {
    "fair-appraisers": {
      "type": "streamable-http",
      "url": "https://mcp.fairappraisers.org/mcp"
    }
  }
}
```

### Local Docker / stdio Bridge (Optional)

For MCP hosts that require a local `stdio` process or container image, this repository includes a zero-dependency Node.js bridge (`index.mjs`) and `Dockerfile` that forwards JSON-RPC over `stdio` to `https://mcp.fairappraisers.org/mcp` (override with `FAIR_MCP_URL`):

```bash
docker build -t fair-appraisers-mcp . && docker run -i --rm fair-appraisers-mcp
```

## Available Tools

All tools are annotated `readOnlyHint: true` and `destructiveHint: false`. They do not create leads, send messages, submit reviews, claim profiles, or expose private/admin fields.

### 1. `search_appraisers`

Search public FAIR directory profiles by location, ZIP code, state, specialty, intended use, and radius.

Parameters:
- `location` (string, optional): City/state or place name (e.g., `Des Moines, IA`).
- `zip` (string, optional): U.S. ZIP code for radius search.
- `state` (string, optional): Two-letter U.S. state code (e.g., `TX`).
- `specialty` (string, optional): Category such as `fine art`, `jewelry`, `antiques`, `estate`, or `insurance`.
- `intended_use` (string, optional): Formal-use context such as `estate`, `insurance`, `donation`, `IRS`, `court`, `lending`, or `tax`.
- `radius_miles` (number, optional, `1`–`250`): Search radius when `location` or `zip` is provided.
- `q` (string, optional): Text query across public profile fields.
- `limit` (integer, optional, `1`–`25`): Maximum number of profiles to return.

### 2. `get_appraiser_profile`

Fetch one public FAIR appraiser registry profile by member ID, returning public source, status, fee-model metadata, and the profile correction link.

Parameters:
- `id` (string, required): FAIR directory member ID.

### 3. `explain_appraiser_routing`

Explain what questions and profile signals to compare for a formal appraisal need (scope, USPAP-related education where relevant, fee basis, conflicts, and receiving-institution requirements) without treating FAIR as a certifying body.

Parameters:
- `intended_use` (string, optional): e.g., `estate`, `insurance`, `donation`, `IRS`, `court`, `lending`, `tax`.
- `object_type` (string, optional): e.g., `painting`, `jewelry`, `antique furniture`, `collectibles`.
- `location` (string, optional): User location or service area.

### 4. `get_state_fee_summary`

Return state-level or national fee-disclosure counts and posted hourly benchmark medians (`$175/hr` national median, IQR `$133–$250/hr`) from the `CC BY 4.0` 2026 Fee Transparency Report (`citation_url` and `dataset_doi: https://doi.org/10.5281/zenodo.24748622` included on every tool response).

Parameters:
- `state` (string, optional): Two-letter U.S. state or DC code (e.g., `CA`, `TX`, `FL`, `NY`), or omit for national coverage + top 10 states.

### 5. `get_irs_form_8283_thresholds`

Return official IRS Form 8283 / Publication 561 noncash charitable appraisal dollar thresholds (`$500`, `$5,000`, `$20,000`, `$500,000`) with aggregation and non-contingent fee rules (informational reference only).

Parameters:
- `estimated_value_usd` (number, optional): Estimated fair market value in USD to highlight the applicable tier.
- `item_category` (string, optional): Property category (e.g., `painting`, `art`, `antiques`, `jewelry`).

## Example Prompts

- *"Use FAIR to find fine art appraisers near Des Moines, Iowa."*
- *"I need a jewelry appraiser near Austin, TX for insurance documentation."*
- *"Find antique appraisers in Pennsylvania using FAIR."*
- *"How should I compare appraisers for an IRS charitable donation appraisal of a painting?"*
- *"Show me the public FAIR profile for `<member-id>`."*

## Related FAIR Resources

- [FAIR Appraisers Home](https://fairappraisers.org/)
- [FAIR MCP Connector Documentation](https://fairappraisers.org/mcp/)
- [2026 Appraisal Fee Report](https://fairappraisers.org/fee-transparency-index/)
- [How to Verify an Appraiser](https://fairappraisers.org/how-to-verify-an-appraiser/)
- [Privacy Policy](https://fairappraisers.org/privacy/) · [Terms](https://fairappraisers.org/terms/) · [Listing Policy](https://fairappraisers.org/policies/listing/) · [Corrections Policy](https://fairappraisers.org/trust/corrections-updates-policy/)

## Open Research Dataset (CC BY 4.0)

This repository also mirrors the aggregated, zero-PII benchmark data from the **2026 Appraisal Fee Report** under [`datasets/fee-report-2026/`](datasets/fee-report-2026/):

- **Interactive Index & Methodology:** https://fairappraisers.org/fee-transparency-index/
- **Appraiser Verification Checklist:** https://fairappraisers.org/how-to-verify-an-appraiser/
- **Kaggle Dataset (CC BY 4.0):** https://www.kaggle.com/datasets/appraisily/2026-u-s-appraisal-fee-transparency-report
- **Zenodo / CERN DOI (CC BY 4.0):** https://doi.org/10.5281/zenodo.24748622 ([Zenodo Record 24748622](https://zenodo.org/records/24748622))
- **Hugging Face Dataset (CC BY 4.0):** https://huggingface.co/datasets/ratonxi1235/fair-appraisal-fee-report-2026
- **Hugging Face Interactive Explorer Space:** https://huggingface.co/spaces/ratonxi1235/fair-appraisal-fee-explorer
- **Live Transparency JSON Feed:** https://fairappraisers.org/transparency/latest.json

## Interactive Notebook & Agent Framework Examples

- **Google Colab (Executable Python Benchmark):** [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/Appraisily/fair-appraisers-mcp/blob/main/notebooks/appraisal-fee-benchmark-2026.ipynb)
- **Framework Examples:** See [`examples/`](./examples/) for **LangChain**, **LlamaIndex**, **Vercel AI SDK**, **PydanticAI**, **Continue.dev**, **Block Goose**, **LibreChat**, and **n8n**.
- **Data Dictionary & Reproducible Verification:** [`docs/data-dictionary.md`](./docs/data-dictionary.md) · [`datapackage.json`](./datapackage.json) · `node scripts/verify-report-counts.mjs`

## 1-Click Editor Setup (Cursor & VS Code)

- **Cursor (`.cursor/mcp.json`):**
  ```json
  { "mcpServers": { "fair-appraisers": { "url": "https://mcp.fairappraisers.org/mcp" } } }
  ```
- **VS Code Copilot (`.vscode/mcp.json`):**
  ```json
  { "servers": { "fair-appraisers": { "type": "http", "url": "https://mcp.fairappraisers.org/mcp" } } }
  ```
- **Additional Examples:** [`examples/crewai.py`](./examples/crewai.py) · [`examples/open-webui-tool.py`](./examples/open-webui-tool.py) · [`examples/eval-hallucination-benchmark.md`](./examples/eval-hallucination-benchmark.md)

### Zed Editor (`#068`)
Copy [`examples/zed-settings.json`](examples/zed-settings.json) into your Zed `settings.json` (`context_servers`) to connect to `https://mcp.fairappraisers.org/mcp` over remote Streamable HTTP with zero API keys.

### Cost Estimator Formulas (`#366`)
Open estimation formulas powering the FAIR Cost Calculator live in [`packages/cost-estimator/costCalculatorModel.ts`](./packages/cost-estimator/costCalculatorModel.ts) (`CC BY 4.0`, [live tool](https://fairappraisers.org/art-appraisal-cost-calculator/)).
