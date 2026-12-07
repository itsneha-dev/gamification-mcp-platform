import { McpServer } from "@modelcontextprotocol/server";
import { callBackend } from "../config/backend.js";
import z from "zod";
import { getUserAccessToken } from "../config/auth.js";

export const getRewardWinnerTools =(server : McpServer) => {
server.registerTool(
    "get_reward_winners",
    {
      description: "Get a list of reward winners",
      inputSchema: z.object({
        page: z.number().int().positive().optional().default(1).describe("Page number for pagination"),
        limit: z.number().int().positive().max(100).optional().default(10).describe("Number of items per page"),
        search: z.string().trim().optional().describe("Search term for filtering reward winners"),
        status: z.enum(["PENDING", "APPROVED", "DELIVERED", "CANCELLED"]).optional().describe("Status of the reward winner"),
        scheme_id: z.number().int().positive().optional().describe("ID of the scheme"),
        reward_id: z.number().int().positive().optional().describe("ID of the reward"),
      }),
    },
    async ({page, limit, search, status, scheme_id, reward_id}) => {
      try {
        const result = await callBackend({
          method: "GET",
          path: `/reward-winners`,
          token: getUserAccessToken(),
          query: {
            page,
            limit,
            search,
            status,
            scheme_id,
            reward_id
          }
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
                  : "Failed to fetch reward winners",
            },
          ],
        };
      }
    }
  );
server.registerTool(
    "get_reward_winner_by_id",
    {
      description: "Get a reward winner by ID",
        inputSchema: z.object({
            id: z.number().int().positive().describe("ID of the reward winner"),    
    }),
    },
    async ({id}) => {
        try {
            const result = await callBackend({
                method: "GET",  
                path: `/reward-winners/${id}`,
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
                                : "Failed to fetch reward winner",
                    },
                ],
            };
        
        }
    }   
)
}