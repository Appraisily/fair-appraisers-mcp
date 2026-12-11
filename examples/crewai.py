"""Connect CrewAI to the public zero-auth FAIR Appraisers MCP server."""
from crewai import Agent
from crewai_tools import MCPServerAdapter

server_params = {
    "url": "https://mcp.fairappraisers.org/mcp",
    "transport": "streamable-http",
}

def build_estate_research_agent():
    with MCPServerAdapter(server_params) as tools:
        return Agent(
            role="Personal-Property Appraisal Researcher",
            goal="Verify U.S. appraiser options and CC BY 4.0 fee benchmarks via FAIR",
            backstory="Uses public directory records and empirical fee data without inventing quotes.",
            tools=tools,
        )
