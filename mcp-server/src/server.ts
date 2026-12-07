
import { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";

import { registerSchemeTools } from "./tools/scheme.tools.js";
import { profileTool } from "./tools/profile.tools.js";
import { getUserTool } from "./tools/user.tools.js";
import { getRewardTool } from "./tools/reward.tools.js";
import { getRewardWinnerTools } from "./tools/rewardWinner.tools.js";
import { getTransctionTool } from "./tools/transaction.tools.js";
import { authTools } from "./tools/login.tools.js";

export const createGamificationMcpServer = () => {
  const server = new McpServer({
    name: "gamification-mcp-server",
    version: "1.0.0",
  });

  server.registerTool(
    "hello",
    {
      description: "Returns a greeting message",
      inputSchema: z.object({
        name: z.string().describe("Name of the user"),
      }),
    },
    async ({ name }) => ({
      content: [
        {
          type: "text",
          text: `Hello ${name}! Your Gamification MCP Server is working.`,
        },
      ],
    })
  );

  registerSchemeTools(server);
  profileTool(server);
  getUserTool(server);
  getRewardTool(server);
  getRewardWinnerTools(server);
  getTransctionTool(server);
  authTools(server);

  return server;
};
