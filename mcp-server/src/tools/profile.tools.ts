import { McpServer } from "@modelcontextprotocol/server";
import { callBackend } from "../config/backend.js";
import { getUserAccessToken } from "../config/auth.js";



export const profileTool = (server:McpServer) =>{
server.registerTool(
    "get_profile",
    {
      description: "Get user profile",
    },
    async () => {
      try {
        const result = await callBackend({
          method: "GET",
          path: "/profile",
          token: getUserAccessToken(),
        });
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(result, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text:
                error instanceof Error
                  ? error.message
                  : "Failed to fetch profile",
            },
          ],
        };
      }
    }
  );
};
