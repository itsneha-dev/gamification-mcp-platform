import { McpServer } from "@modelcontextprotocol/server";
import { callBackend } from "../config/backend.js";
import z from "zod";
import { setUserAccessToken } from "../config/auth.js";

export const authTools = (server:McpServer) =>{

server.registerTool(
    "register_user",
    {   
    description: "Register a new user with the provided name, email, password, and optional phone number",  
    inputSchema: z.object({
        name: z.string().min(2).describe("Name of the user"),
        email: z.string().email().describe("Email of the user"),
        password: z.string().min(8).describe("Password of the user"),
        phone: z.string().max(15).nullable().describe("Optional phone number of the user"),
    }),
    },  
   async ({ name, email, password, phone }) => {    
    try {
        const result = await callBackend({
            method: "POST",
            path: "/auth/register",
            body: {
                name,
                email,
                password,
                phone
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
        }catch (error) {
       return {
        isError: true,
        content: [  
            {
                type: "text",
                text:
                    error instanceof Error
                        ? error.message 
                        : "Failed to register user",
            },
        ],
    };
}
   }
);
server.registerTool(
    "login_user",
    {   
    description: "Login a user with the provided email and password",
    inputSchema: z.object({
        email: z.string().email().describe("Email of the user"),
        password: z.string().min(8).describe("Password of the user"),
    }),
    },  
 
async ({ email, password }) => {
  try {
    const result: any = await callBackend({
      method: "POST",
      path: "/auth/login",
      body: {
        email,
        password,
      },
    });

    // Extract JWT from login response
    const accessToken = result?.data?.token;

    if (!accessToken) {
      throw new Error("Login successful but access token was not returned");
    }

    // Store token in memory
    setUserAccessToken(accessToken);

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({
            success: true,
            message: "Login successful. Authentication token stored.",
            user: result.data.user,
          }, null, 2),
        },
      ],
    };

  } catch (error) {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: error instanceof Error
            ? error.message
            : "Failed to login user",
        },
      ],
    };
  }
}


);
}