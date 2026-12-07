
import { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { callBackend } from "../config/backend.js";
import { getUserAccessToken } from "../config/auth.js";

export const registerSchemeTools = (server: McpServer) => {

  // 1. Get all schemes
  server.registerTool(
    "get_schemes",
    {
      description: "Get all schemes with pagination, search and status filters",

      inputSchema: {
        page: z.number().int().positive().optional(),
        limit: z.number().int().positive().optional(),
        search: z.string().optional(),
        status: z.enum([
          "DRAFT",
          "ACTIVE",
          "PAUSED",
          "COMPLETED",
          "ARCHIVED",
        ]).optional(),
      },
    },
    async ({ page, limit, search, status }) => {
      try {
        const result = await callBackend({
          method: "GET",
          path: "/schemes",
          token: getUserAccessToken(),
          query: {
            page,
            limit,
            search,
            status,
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
                  : "Failed to fetch schemes",
            },
          ],
        };
      }
    }
  );

  // 2. Get scheme by ID
  server.registerTool(
    "get_scheme_by_id",
    {
      description: "Get scheme details using its scheme ID",

      inputSchema: {
        id: z.number().int().positive(),
      },
    },
    async ({ id }) => {
      try {
        const result = await callBackend({
          method: "GET",
          path: `/schemes/${id}`,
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
                  : "Failed to fetch scheme",
            },
          ],
        };
      }
    }
  );

  server.registerTool(
    "create_scheme",
    {
      description: "Create a new scheme",
        inputSchema: z.object({ 
            scheme_code: z.string().describe("Unique code for the scheme"), 
            name: z.string().describe("Name of the scheme"),
            description: z.string().describe("Description of the scheme"),
            start_date: z.string().describe("Start date of the scheme in YYYY-MM-DD format"),
            end_date: z.string().describe("End date of the scheme in YYYY-MM-DD format"),
        })
    },
    async ({ scheme_code, name, description, start_date, end_date }) => {
      try {
        const result = await callBackend({
          method: "POST",
          path: "/schemes",
          token: getUserAccessToken(),
          body: {
            scheme_code,
            name,
            description,
            start_date,
            end_date,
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
                  : "Failed to create scheme",
            },
          ],
        };
      }
    }
  );
};
