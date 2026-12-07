import { McpServer } from "@modelcontextprotocol/server";
import { callBackend } from "../config/backend.js";
import z from "zod";
import { getUserAccessToken } from "../config/auth.js";

export const getUserTool = (server: McpServer) =>{

    server.registerTool(
        "get_user",
        {
          description: "Get user information",
        },
        async () => {
          try {
            const result = await callBackend({
              method: "GET",
              path: "/users",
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
                      : "Failed to fetch user information",
                },
              ],
            };
          }
        }
      );

      server.registerTool(
        "get_user_by_id",
        {
          description: "Get user information by ID",
          inputSchema: z.object({
            id: z.number().int().positive().describe("ID of the user"),
          }),
        },
        async ({ id }) => {
          try {
            const result = await callBackend({
              method: "GET",
              path: `/users/${id}`,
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
                      : "Failed to fetch user information",
                },
              ],
            };
          }
        }
      );

      server.registerTool(
        "create_user",
        {
          description: "Create a new user",
            inputSchema: z.object({ 
                name: z.string().describe("Name of the user"),
                email: z.string().email().describe("Email of the user"),
                password: z.string().describe("Password of the user"),
                phone: z.string().describe("Phone number of the user"),
            }),
        },
        async ({ name, email, password, phone }) => {
          try {
            const result = await callBackend({
              method: "POST",
              path: "/users",
              token: getUserAccessToken(),
              body: {
                name,
                email,
                password,
                phone,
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
                      : "Failed to create user",
                },
              ],
            };
          }
        }
      );
};
