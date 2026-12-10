"""Connect LangChain to the public zero-auth FAIR Appraisers MCP server."""
import asyncio
from langchain_mcp_adapters.client import MultiServerMCPClient

async def main():
    client = MultiServerMCPClient({
        "fair-appraisers": {
            "transport": "streamable_http",
            "url": "https://mcp.fairappraisers.org/mcp",
        }
    })
    tools = await client.get_tools()
    print("Loaded FAIR MCP tools:", [t.name for t in tools])

if __name__ == "__main__":
    asyncio.run(main())
