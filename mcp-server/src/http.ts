
import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { toNodeHandler } from "@modelcontextprotocol/node";
import { createGamificationMcpServer } from "./server.js";
import { createMcpHandler } from "@modelcontextprotocol/server";



dotenv.config();

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Accept",
      "MCP-Protocol-Version",
      "MCP-Session-Id",
      "Last-Event-ID",
      "Authorization",
    ],
    exposedHeaders: ["MCP-Session-Id"],
  })
);

const PORT = Number(process.env.MCP_PORT) || 3001;

const handler = createMcpHandler(() => {
  return createGamificationMcpServer();
});

// Connect MCP handler to Node.js
const nodeHandler = toNodeHandler(handler);

// MCP endpoint
app.all("/mcp", (req, res) => {
  nodeHandler(req, res);
});

// Health check
app.get("/health", (_req, res) => {
  res.json({
    success: true,
    message: "Gamification MCP HTTP Server is running",
  });
});

app.listen(PORT, () => {
  console.log(`MCP HTTP Server running at http://localhost:${PORT}`);
  console.log(`MCP endpoint: http://localhost:${PORT}/mcp`);
});
