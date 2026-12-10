"""Query FAIR Appraisers OpenAPI / MCP benchmarks from LlamaIndex."""
import urllib.request, json

def fetch_fair_fee_benchmarks() -> dict:
    req = urllib.request.Request(
        "https://fairappraisers.org/fee-transparency-index/fee-report-2026.json",
        headers={"User-Agent": "fair-llamaindex-example/1.0"},
    )
    return json.loads(urllib.request.urlopen(req, timeout=15).read().decode("utf-8"))
