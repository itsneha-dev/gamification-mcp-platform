import { McpServer } from "@modelcontextprotocol/server";
import { callBackend } from "../config/backend.js";
import z from "zod";
import { getUserAccessToken } from "../config/auth.js";


export const getRewardTool = (server:McpServer) =>{
server.registerTool(
    "get_rewards",
    {
      description: "Get all rewards",
      inputSchema:{
        page: z.number().int().positive().optional(),
                limit: z.number().int().positive().optional(),
                search: z.string().optional(),
                reward_type: z.enum(["PHYSICAL", "DIGITAL", "VIRTUAL"]).optional(),
                status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
                scheme_id: z.number().int().positive().optional(),         
      },
    },
    async ({ page, limit, search, reward_type, status, scheme_id }) => {
      try {
        const result = await callBackend({
          method: "GET",
          path: "/rewards",
          token: getUserAccessToken(),
          query: {
            page,
            limit,
            search,
            reward_type,
            status,
            scheme_id,
          },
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
                  : "Failed to fetch rewards",
            },
          ],
        };
      }
    }
  );

  server.registerTool(
    "get_reward_by_id",
    {
      description: "Get a reward by its ID",
      inputSchema: {
        id: z.number().int().positive().describe("ID of the reward"),
      },
    },
    async ({ id }) => {
      try {
        const result = await callBackend({
          method: "GET",
          path: `/rewards/${id}`,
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
                  : "Failed to fetch reward",
            },
          ],
        };
      }
    }
  );
  server.registerTool(
    "created_reward",
    {
      description: "Create a new reward",
      inputSchema: {
        reward_name: z.string().min(1).max(255),
        reward_type: z.enum(["PHYSICAL", "DIGITAL"]),
        description: z.string().max(1000).optional(),
        image_url: z.string().url().optional(),
        scheme_id: z.number().int().positive(),
        total_quantity: z.number().int().positive(),
        available_quantity: z.number().int().positive(),
        points_required: z.number().int().positive(),
      },
    },
    async ({ reward_name, reward_type, description, image_url, scheme_id, total_quantity, available_quantity, points_required }) => {
      try {
        const result = await callBackend({
          method: "POST",
          path: "/rewards",
          token: getUserAccessToken(),
          body: {
            reward_name,
            reward_type,
            description,
            image_url,
            scheme_id,
            total_quantity,
            available_quantity,
            points_required
          },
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
                  : "Failed to create reward",
            },
          ],
        };
      }
    }
  );

};
