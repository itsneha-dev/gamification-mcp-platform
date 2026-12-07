import { McpServer } from "@modelcontextprotocol/server";
import { callBackend } from "../config/backend.js";
import z from "zod";
import { getUserAccessToken } from "../config/auth.js";

export const getTransctionTool = (server:McpServer) =>{
server.registerTool(
    "play_scheme",
    {   
    description: "Play a scheme with the provided scheme ID",
    inputSchema: z.object({
        scheme_id: z.number().int().positive().describe("ID of the scheme to play"),    
        userId: z.number().int().positive().describe("ID of the user playing the scheme"),
    }),
    },  
   async ({ scheme_id, userId }) => {
        try {
            const result = await callBackend({
                method: "POST", 
                path: `/transactions/play`,
                token: getUserAccessToken(),
                body: {
                    scheme_id,
                    userId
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
                                : "Failed to play scheme",
                    },
                ],
            };
        }
    }
);
}