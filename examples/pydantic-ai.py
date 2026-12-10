"""Connect PydanticAI to the public read-only FAIR Appraisers MCP server."""
from pydantic_ai import Agent
from pydantic_ai.mcp import MCPServerStreamableHTTP

fair_mcp = MCPServerStreamableHTTP("https://mcp.fairappraisers.org/mcp")
agent = Agent("openai:gpt-4.1-mini", mcp_servers=[fair_mcp])
