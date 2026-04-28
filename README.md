# Callixis MCP Server and Client

A comprehensive Model Context Protocol (MCP) implementation featuring a full-featured server and client with extensive tool support, following MCP best practices.

## Features

### Server Features
- **Comprehensive Tool Set**: 14+ tools covering filesystem, web, database, Git, AI, system, communication, and search operations
- **Resource Management**: Dynamic resource discovery and access
- **Prompt Templates**: Reusable prompt templates for common tasks
- **Sampling Support**: LLM sampling capabilities for AI interactions
- **Multiple Transports**: HTTP/SSE and WebSocket support

### Client Features
- **CLI Interface**: Command-line interface with multiple commands
- **Progressive Discovery**: Dynamic tool and resource discovery
- **Programmatic Calling**: Direct tool invocation capabilities
- **Interactive Mode**: Interactive shell for MCP operations

### Tools Included
- **Filesystem**: File operations, directory management, search
- **Web**: HTTP requests, web scraping, API interactions
- **Database**: SQL execution, connection management
- **Git**: Repository operations, version control
- **AI**: Integration with various AI services
- **System**: Process management, system information
- **Communication**: Email, messaging, notifications
- **Search**: Web search, data querying

## Quick Start

### Prerequisites
- Node.js 18+ (LTS recommended)
- Git

### Setup
1. Clone the repository:
   ```bash
   git clone https://github.com/drpeppernut/Callixis-MCP.git
   cd Callixis-MCP
   ```

2. Run the setup script:
   ```bash
   # On Windows
   setup.bat

   # Or manually:
   npm install
   npm run build
   ```

3. Start the server:
   ```bash
   npm run dev
   ```

4. In another terminal, start the client:
   ```bash
   npm run client
   ```

## Usage

### Server
The server provides MCP protocol endpoints for tools, resources, prompts, and sampling.

### Client Commands
- `tools` - List available tools
- `call <tool> [args]` - Call a specific tool
- `search <query>` - Search for tools/resources
- `execute <command>` - Execute a command
- `interactive` - Start interactive mode

## Architecture

### Server Architecture
```
src/server/
├── index.ts          # Main server entry point
├── tools/            # Tool definitions and handlers
├── resources/        # Resource management
├── prompts/          # Prompt templates
└── sampling/         # LLM sampling support
```

### Client Architecture
```
src/client/
├── index.ts          # Main client with CLI
├── commands/         # CLI command implementations
└── utils/            # Client utilities
```

## Configuration

### Environment Variables
- `MCP_SERVER_PORT` - Server port (default: 3000)
- `MCP_TRANSPORT` - Transport type (http-sse, websocket)
- `MCP_LOG_LEVEL` - Logging level (info, debug, error)

### Transport Options
- **HTTP/SSE**: Standard HTTP with Server-Sent Events
- **WebSocket**: Bidirectional WebSocket communication

## Development

### Building
```bash
npm run build
```

### Testing
```bash
npm test
```

### Development Server
```bash
npm run dev
```

## API Reference

### Server Endpoints
- `POST /tools/call` - Call a tool
- `GET /tools/list` - List available tools
- `GET /resources/list` - List resources
- `POST /resources/read` - Read a resource
- `GET /prompts/list` - List prompts
- `POST /prompts/get` - Get a prompt
- `POST /sampling/createMessage` - Create a message via sampling

### Client API
The client provides a programmatic interface for MCP operations:

```typescript
import { CallixisMCPClient } from './src/client';

const client = new CallixisMCPClient();
await client.connect();
const tools = await client.listTools();
```

## Best Practices

This implementation follows MCP best practices:
- Progressive discovery of capabilities
- Comprehensive error handling
- Type-safe interfaces
- Modular architecture
- Extensive testing
- Clear documentation

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Roadmap

- [ ] Full AI service integrations
- [ ] Database driver support
- [ ] Email service integrations
- [ ] Advanced search capabilities
- [ ] GUI client interface
- [ ] Plugin system
- [ ] Cloud deployment support
- `quit` - Exit

## Development

```bash
npm run dev:server  # Development server with watch
npm run dev:client  # Development client with watch
npm test            # Run tests
npm run lint        # Lint code
npm run format      # Format code
```

## Architecture

The project follows MCP best practices:
- Progressive discovery to manage context window usage
- Programmatic tool calling for complex workflows
- Dynamic server management for efficiency
- Comprehensive security measures

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

Apache-2.0