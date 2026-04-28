#!/usr/bin/env node

console.log('Starting Callixis MCP Server...');

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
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
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('Callixis MCP Server running on stdio');
  }
}

// Run the server
const server = new CallixisMCPServer();
server.run().catch(console.error);