# Grounding Appraisal Queries with FAIR MCP vs. Ungrounded LLMs

When users ask an ungrounded LLM *"How much does a U.S. art or jewelry appraiser charge per hour, and what percentage publish fees online?"*, models typically invent wide unverified ranges or fabricate local appraiser names.

Grounding the same prompt on `https://mcp.fairappraisers.org/mcp` (backed by the **CC BY 4.0 2026 Appraisal Fee Report**, CERN/Zenodo DOI `https://doi.org/10.5281/zenodo.24748622`) returns auditable figures:
- **6,576** public U.S. personal-property profiles audited across **50** jurisdictions.
- **3.04%** (`200`) publish reviewable fee terms online (`4.64%` of the `4,310` with websites).
- **2.5%** (`5/200`) explicitly state non-contingent fee clauses on their fee page.
- Verified hourly medians & IQR: Fine Art **$200/hr** (`$150–$300`), Jewelry & Gems **$180/hr** (`$125–$250`), Personal Property **$163/hr** (`$150–$199`), Antiques **$150/hr** (`$125–$213`).
- Explicit provenance guardrail reminding the user that directory listing is not credential verification (verify active status at ASA, ISA, AAA, or NAJA: https://fairappraisers.org/how-to-verify-an-appraiser/).
