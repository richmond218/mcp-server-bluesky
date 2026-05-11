#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { BlueskyClient } from "./bluesky/client.js";
import { runTool } from "./tools/index.js";
import { TOOL_DEFINITIONS } from "./tool-definitions.js";
import type { ToolName } from "./types.js";

const VALID_TOOL_NAMES = new Set<string>(TOOL_DEFINITIONS.map((t) => t.name));

async function main(): Promise<void> {
  const server = new Server(
    { name: "mcp-server-bluesky", version: "0.1.0" },
    { capabilities: { tools: {} } },
  );

  const client = new BlueskyClient({
    userAgent: "mcp-server-bluesky/0.1 (+https://github.com/richmond218/mcp-server-bluesky)",
  });

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: TOOL_DEFINITIONS,
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    if (!VALID_TOOL_NAMES.has(name)) {
      return {
        isError: true,
        content: [
          { type: "text" as const, text: `Unknown tool: ${name}. Valid tools: ${[...VALID_TOOL_NAMES].join(", ")}` },
        ],
      };
    }
    try {
      const result = await runTool(name as ToolName, args ?? {}, client);
      return {
        content: [
          { type: "text" as const, text: JSON.stringify(result, null, 2) },
        ],
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return {
        isError: true,
        content: [
          { type: "text" as const, text: `Tool '${name}' failed: ${message}` },
        ],
      };
    }
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
  process.stderr.write("[mcp-server-bluesky] ready\n");
}

main().catch((err) => {
  process.stderr.write(`[mcp-server-bluesky] fatal: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
