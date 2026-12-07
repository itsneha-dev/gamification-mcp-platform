
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from
  "@modelcontextprotocol/sdk/client/streamableHttp.js";

const MCP_SERVER_URL = "http://localhost:3001/mcp";

let mcpClient: Client | null = null;
let transport: StreamableHTTPClientTransport | null = null;

export const connectMcpServer = async () => {
  if (mcpClient && transport) {
    return "Already connected to MCP server";
  }

  // Create a fresh client and transport
  const newClient = new Client({
    name: "gamification-frontend-client",
    version: "1.0.0",
  });

  const newTransport = new StreamableHTTPClientTransport(
    new URL(MCP_SERVER_URL)
  );

  try {
    await newClient.connect(newTransport);

    mcpClient = newClient;
    transport = newTransport;

    return "Connected to MCP server successfully";
  } catch (error) {
    await newClient.close().catch(() => {});
    throw error;
  }
};

export const getMcpClient = () => {
  if (!mcpClient) {
    throw new Error("MCP client is not connected");
  }

  return mcpClient;
};

export const disconnectMcpServer = async () => {
  if (!mcpClient) return;

  const clientToClose = mcpClient;

  // Reset references so another connection can be created
  mcpClient = null;
  transport = null;

  await clientToClose.close();
};


export const executeMcpTool = async (
  toolName: string,
  args: Record<string, unknown> = {}
) => {
  const client = getMcpClient();

  try {
    const result = await client.callTool({
      name: toolName,
      arguments: args,
    });

    return result;
  } catch (error) {
    console.error(`Failed to execute MCP tool: ${toolName}`, error);
    throw error;
  }
};

