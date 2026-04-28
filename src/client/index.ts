#!/usr/bin/env node

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { spawn } from 'child_process';

class CallixisMCPClient {
  private client: Client;
  private serverProcess: any;

  constructor() {
    this.client = new Client(
      {
        name: 'callixis-mcp-client',
        version: '1.0.0',
      },
      {
        capabilities: {},
      }
    );
  }

  async connectToServer(serverPath: string) {
    // Start the server process
    this.serverProcess = spawn('node', [serverPath], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    // Create transport
    const transport = new StdioServerTransport(
      this.serverProcess.stdout,
      this.serverProcess.stdin
    );

    await this.client.connect(transport);

    // Initialize
    const initResult = await this.client.request(
      { method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {} } },
      { timeout: 10000 }
    );

    console.log('Connected to server:', initResult);
  }

  async listTools() {
    const result = await this.client.request({ method: 'tools/list' });
    return result.tools;
  }

  async callTool(name: string, args: any) {
    const result = await this.client.request({
      method: 'tools/call',
      params: { name, arguments: args }
    });
    return result;
  }

  async listResources() {
    const result = await this.client.request({ method: 'resources/list' });
    return result.resources;
  }

  async readResource(uri: string) {
    const result = await this.client.request({
      method: 'resources/read',
      params: { uri }
    });
    return result;
  }

  async disconnect() {
    if (this.serverProcess) {
      this.serverProcess.kill();
    }
    await this.client.close();
  }

  // Progressive discovery methods
  async searchTools(query: string) {
    const allTools = await this.listTools();
    // Simple keyword matching - could be enhanced with embeddings
    return allTools.filter(tool =>
      tool.name.toLowerCase().includes(query.toLowerCase()) ||
      tool.description.toLowerCase().includes(query.toLowerCase())
    );
  }

  async getToolDetails(toolName: string) {
    const allTools = await this.listTools();
    return allTools.find(tool => tool.name === toolName);
  }

  // Programmatic tool calling
  async executeCode(code: string) {
    // Placeholder for sandboxed execution
    // In a real implementation, this would use a sandbox like Deno or isolated-vm
    console.log('Executing code:', code);

    // Parse and execute simple tool calls
    const toolCallRegex = /await (\w+)\(([^)]*)\)/g;
    let match;
    const results = [];

    while ((match = toolCallRegex.exec(code)) !== null) {
      const [, toolName, argsStr] = match;
      try {
        let args = {};
        if (argsStr.trim()) {
          // Simple JSON parsing - in reality, use a proper parser
          args = JSON.parse(`{${argsStr}}`);
        }
        const result = await this.callTool(toolName, args);
        results.push(result);
      } catch (error) {
        results.push({ error: error.message });
      }
    }

    return results;
  }
}

// CLI interface
import { Command } from 'commander';

const program = new Command();

program
  .name('callixis-mcp-client')
  .description('Callixis MCP Client')
  .version('1.0.0');

program
  .command('connect')
  .description('Connect to MCP server')
  .argument('<serverPath>', 'Path to server script')
  .action(async (serverPath) => {
    const client = new CallixisMCPClient();
    try {
      await client.connectToServer(serverPath);
      console.log('Connected successfully');

      // Interactive mode
      const readline = await import('readline');
      const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
      });

      const askCommand = () => {
        rl.question('> ', async (input) => {
          const [command, ...args] = input.split(' ');

          try {
            switch (command) {
              case 'tools':
                const tools = await client.listTools();
                console.log('Tools:', tools.map(t => t.name));
                break;
              case 'call':
                const [toolName, ...toolArgs] = args;
                const result = await client.callTool(toolName, JSON.parse(toolArgs.join(' ') || '{}'));
                console.log('Result:', result);
                break;
              case 'resources':
                const resources = await client.listResources();
                console.log('Resources:', resources.map(r => r.uri));
                break;
              case 'search':
                const [searchQuery] = args;
                const searchResults = await client.searchTools(searchQuery);
                console.log('Search results:', searchResults.map(t => `${t.name}: ${t.description}`));
                break;
              case 'details':
                const [toolName] = args;
                const details = await client.getToolDetails(toolName);
                console.log('Tool details:', details);
                break;
              case 'execute':
                const codeToExecute = args.join(' ');
                const execResults = await client.executeCode(codeToExecute);
                console.log('Execution results:', execResults);
                break;
              case 'quit':
                await client.disconnect();
                rl.close();
                return;
              default:
                console.log('Commands: tools, call <name> [args], resources, read <uri>, search <query>, details <tool>, execute <code>, quit');
            }
          } catch (error) {
            console.error('Error:', error);
          }

          askCommand();
        });
      };

      askCommand();

    } catch (error) {
      console.error('Connection failed:', error);
      process.exit(1);
    }
  });

program.parse();