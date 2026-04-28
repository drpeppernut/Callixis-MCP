#!/usr/bin/env node

console.log('Starting Callixis MCP Server...');

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { SSEServerTransport } from '@modelcontextprotocol/sdk/server/sse.js';
import http from 'http';
import {
  CallToolRequestSchema,
  ErrorCode,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  McpError,
  ReadResourceRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
  CreateMessageRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

// Import tool handlers
import { handleListTools } from './tools/index.js';
import { handleCallTool } from './tools/index.js';
import { handleListResources } from './resources/index.js';
import { handleReadResource } from './resources/index.js';
import { handleListPrompts } from './prompts/index.js';
import { handleGetPrompt } from './prompts/index.js';
import { handleCreateMessage } from './sampling/index.js';

class CallixisMCPServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: 'callixis-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
          resources: {},
          prompts: {},
          sampling: {},
          roots: {},
          instructions: {},
          tasks: {},
          apps: {},
        },
      }
    );

    this.setupHandlers();
  }

  private setupHandlers() {
    // Tools
    this.server.setRequestHandler(ListToolsRequestSchema, handleListTools);
    this.server.setRequestHandler(CallToolRequestSchema, handleCallTool);

    // Resources
    this.server.setRequestHandler(ListResourcesRequestSchema, handleListResources);
    this.server.setRequestHandler(ReadResourceRequestSchema, handleReadResource);

    // Prompts
    this.server.setRequestHandler(ListPromptsRequestSchema, handleListPrompts);
    this.server.setRequestHandler(GetPromptRequestSchema, handleGetPrompt);

    // Sampling
    this.server.setRequestHandler(CreateMessageRequestSchema, handleCreateMessage);
  }

  async run() {
    const transportType = process.env.TRANSPORT || 'stdio';

    if (transportType === 'stdio') {
      const transport = new StdioServerTransport();
      await this.server.connect(transport);
      console.error('Callixis MCP Server running on stdio');
      return;
    }

    // HTTP SSE transport
    if (transportType === 'http' || transportType === 'sse') {
      const port = Number(process.env.PORT || 3000);
      let currentTransport: SSEServerTransport | null = null;

      const server = http.createServer(async (req, res) => {
        try {
          const url = new URL(req.url || '/', `http://${req.headers.host}`);
          if (req.method === 'GET' && url.pathname === '/sse') {
            // Establish SSE transport
            currentTransport = new SSEServerTransport('/sse', res);
            await this.server.connect(currentTransport);
            // keep connection open
            return;
          }

          if (req.method === 'POST' && url.pathname === '/sse') {
            if (!currentTransport) {
              res.writeHead(410).end('No active SSE session');
              return;
            }
            await currentTransport.handlePostMessage(req, res);
            return;
          }

          res.writeHead(404).end('Not found');
        } catch (err) {
          res.writeHead(500).end(String(err));
        }
      });

      server.listen(port, () => console.error(`Callixis MCP Server running on http://0.0.0.0:${port} (SSE endpoint: /sse)`));
      return;
    }

    console.error(`Unknown transport type: ${transportType}`);
  }
}

// Run the server
const server = new CallixisMCPServer();
server.run().catch(console.error);