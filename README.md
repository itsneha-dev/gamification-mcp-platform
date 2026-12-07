# Gamification MCP Platform

A hands-on project built to understand how an MCP (Model Context Protocol) server and client communicate and integrate with an existing backend application.

## About the Project

I built this project to learn MCP practically.

First, I developed REST APIs using Node.js, Express, TypeScript and MySQL for user management, authentication, gamification schemes, rewards and transactions.

Then, I created an MCP server that exposes these backend APIs as MCP tools. Finally, I developed a React-based MCP client that connects to the server, discovers available tools, accepts user input and displays tool execution responses.

**Note:** This project does not use an LLM or Ollama. The React client directly discovers and executes MCP tools.

## Project Architecture

```text
mcp-learning/
│
├── backend/       # REST API (Express + MySQL)
├── Frontend/      # React MCP Client
├── mcp-server/    # MCP Server
├── .gitignore
└── README.md
```

### Application Flow

```text
React MCP Client
       |
       | Streamable HTTP
       v
    MCP Server
       |
       | REST API Calls
       v
  Express Backend
       |
       v
    MySQL DB
```

## Tech Stack

- **Frontend:** React, TypeScript, Vite
- **Backend:** Node.js, Express.js, TypeScript, MySQL
- **MCP Server:** MCP SDK, TypeScript, Express.js
- **Authentication:** JWT
- **Validation:** Zod

## Features

- REST APIs for users, schemes, rewards and transactions.
- MCP server with registered backend-integrated tools.
- MCP tool discovery and execution.
- React client with dynamic tool listing.
- Dynamic input forms based on tool schemas.
- Formatted JSON response viewer.
- STDIO and Streamable HTTP transports.

## What I Learned

- Creating an MCP server and registering tools.
- Connecting MCP tools with existing REST APIs.
- Discovering tools using `listTools` and executing them using `callTool`.
- Understanding STDIO and Streamable HTTP transport mechanisms.
- Building a React-based MCP client.
- Integrating frontend, backend and database layers.

## Getting Started

**Prerequisites:** Node.js, npm and MySQL.

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/gamification-mcp-platform.git
cd gamification-mcp-platform
```

### 2. Start Backend

```bash
cd backend
npm install
npm run dev
```

Configure your database and environment variables using `.env.example`.

### 3. Start MCP Server

```bash
cd mcp-server
npm install
```

Configure environment variables using `.env.example`.

**Option 1: Streamable HTTP Transport (For React MCP Client)**

Starts the MCP server over HTTP.

```bash
npm run dev
```

MCP endpoint: `http://localhost:3001/mcp`

Health check: `http://localhost:3001/health`

**Option 2: STDIO Transport (For Local MCP Communication)**

```bash
npm run dev:stdio
```

This starts the MCP server using standard input/output for local process-based communication.

**Build and Production Commands**

```bash
npm run build
npm start        # HTTP server
npm run start:stdio  # STDIO server
```

**Test with MCP Inspector**

To inspect and test the HTTP MCP server, open another terminal and run:

```bash
npx @modelcontextprotocol/inspector --transport http --server-url http://localhost:3001/mcp
```

MCP Inspector allows you to connect to the server, discover registered tools, provide inputs and test tool execution.


### 4. Start Frontend

```bash
cd Frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

## Future Improvements

- Support nested objects and arrays in dynamic forms.
- Improve authentication and error handling.
- Add automated tests.
- Integrate an LLM using Ollama.
- Deploy the application.

## Note

This is a learning project focused on understanding MCP architecture, tool registration, client-server communication and REST API integration. AI tools, including ChatGPT, were used as development assistance.
