import { useState } from "react";

import {
  connectMcpServer,
  disconnectMcpServer,
  getMcpClient,
  executeMcpTool,
} from "./services/mcpClient";

import DynamicToolForm from "./components/DynamicToolForm";
import JsonViewer from "./components/JsonViewer";
import { formatMcpResponse } from "./utils/formatMcpResponse";

import "./App.css";

interface McpTool {
  name: string;
  description?: string;
  inputSchema: {
    type?: string;
    properties?: Record<string, any>;
    required?: string[];
  };
}

function App() {
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [executing, setExecuting] = useState(false);

  const [tools, setTools] = useState<McpTool[]>([]);
  const [selectedTool, setSelectedTool] = useState<McpTool | null>(null);

  const [message, setMessage] = useState("");
  const [toolResponse, setToolResponse] = useState<unknown>(null);
  const [executionError, setExecutionError] = useState(false);
  const [search, setSearch] = useState("");

  const handleConnect = async () => {
    try {
      setLoading(true);
      setMessage("Connecting...");
      await connectMcpServer();

      const response = await getMcpClient().listTools();

      setTools(response.tools as McpTool[]);
      setConnected(true);
      setMessage("Connected successfully");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Connection failed");
      setConnected(false);
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      await disconnectMcpServer();

      setConnected(false);
      setTools([]);
      setSelectedTool(null);
      setToolResponse(null);
      setMessage("Disconnected");
    } catch (error) {
      setMessage("Failed to disconnect");
    }
  };

  const handleExecuteTool = async (args: Record<string, unknown>) => {
    if (!selectedTool) return;

    try {
      setExecuting(true);
      setToolResponse(null);
      setExecutionError(false);
      setMessage(`Executing ${selectedTool.name}...`);

      const result = await executeMcpTool(selectedTool.name, args);

      if (result.isError) {
        setExecutionError(true);
        setMessage("Tool execution returned an error");
      } else {
        setMessage("Executed successfully");
      }

      setToolResponse(formatMcpResponse(result));
    } catch (error) {
      setExecutionError(true);
      setMessage("Execution failed");

      setToolResponse({
        error: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setExecuting(false);
    }
  };

  const filteredTools = tools.filter((tool) =>
    tool.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">M</div>
          <div>
            <h2>Gamification</h2>
            <span>MCP Client</span>
          </div>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-heading">
            AVAILABLE TOOLS
            <span>{tools.length}</span>
          </div>

          <input
            className="search-input"
            placeholder="Search tools..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            disabled={!connected}
          />

          <div className="tool-list">
            {!connected && (
              <p className="sidebar-empty">Connect to load tools</p>
            )}

            {filteredTools.map((tool) => (
              <button
                key={tool.name}
                className={`tool-item ${
                  selectedTool?.name === tool.name ? "active" : ""
                }`}
                onClick={() => {
                  setSelectedTool(tool);
                  setToolResponse(null);
                  setMessage("");
                  setExecutionError(false);
                }}
              >
                <span className="tool-indicator" />
                {tool.name}
              </button>
            ))}
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="connection-status">
            <span className={connected ? "status-dot online" : "status-dot"} />
            {connected ? "Server connected" : "Server disconnected"}
          </div>
          <small>localhost:3001/mcp</small>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>Tool Explorer</h1>
            <p>Discover and execute your MCP tools</p>
          </div>

          <div className="connection-actions">
            <span
              className={`connection-label ${connected ? "connected" : ""}`}
            >
              {connected ? "Connected" : "Disconnected"}
            </span>

            {!connected ? (
              <button
                className="primary-button"
                onClick={handleConnect}
                disabled={loading}
              >
                {loading ? "Connecting..." : "Connect Server"}
              </button>
            ) : (
              <button
                className="secondary-button"
                onClick={handleDisconnect}
                disabled={executing}
              >
                Disconnect
              </button>
            )}
          </div>
        </header>

        <div className="workspace">
          {!connected ? (
            <div className="welcome-card">
              <div className="welcome-icon">M</div>
              <h2>Connect to your MCP server</h2>
              <p>
                Connect to discover your tools and execute backend operations
                directly from this dashboard.
              </p>
              <button
                className="primary-button"
                onClick={handleConnect}
                disabled={loading}
              >
                {loading ? "Connecting..." : "Connect MCP Server"}
              </button>
              {message && <p className="message">{message}</p>}
            </div>
          ) : selectedTool ? (
            <div className="tool-workspace">
              <div className="page-heading">
                <div>
                  <span className="eyebrow">TOOL EXECUTION</span>
                  <h2>{selectedTool.name}</h2>
                  <p>
                    {selectedTool.description ||
                      "Execute this MCP tool with the required inputs."}
                  </p>
                </div>

                <span className="tool-badge">MCP TOOL</span>
              </div>

              <section className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>Input Parameters</h3>
                    <p>Provide the required values to execute this tool.</p>
                  </div>
                </div>

                <DynamicToolForm
                  key={selectedTool.name}
                  schema={selectedTool.inputSchema}
                  onExecute={handleExecuteTool}
                  loading={executing}
                />
              </section>

              {(message || toolResponse !== null) && (
                <section className="panel response-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Execution Result</h3>
                      <p>{message}</p>
                    </div>

                    {toolResponse !== null && (
                      <span
                        className={`result-badge ${
                          executionError ? "error" : "success"
                        }`}
                      >
                        {executionError ? "Error" : "Completed"}
                      </span>
                    )}
                  </div>

                  {toolResponse !== null && <JsonViewer data={toolResponse} />}
                </section>
              )}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">⌘</div>
              <h2>Select an MCP tool</h2>
              <p>
                Choose a tool from the sidebar to view its inputs and execute
                it.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
