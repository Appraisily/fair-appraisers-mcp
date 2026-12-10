// Connect Vercel AI SDK to the public read-only FAIR Appraisers MCP server
import { experimental_createMCPClient as createMCPClient } from 'ai';

export async function getFairTools() {
  const client = await createMCPClient({
    transport: {
      type: 'http',
      url: 'https://mcp.fairappraisers.org/mcp',
    },
  });
  return client.tools();
}
