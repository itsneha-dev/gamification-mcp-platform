
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import dotenv from "dotenv";
import { createGamificationMcpServer } from "./server.js";

dotenv.config();

async function main() {
  const server = createGamificationMcpServer();

  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error("Gamification MCP Server started successfully");
}

main().catch((error) => {
  console.error("MCP Server Error:", error);
  process.exitCode = 1;
});
