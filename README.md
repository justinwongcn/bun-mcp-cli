# MCP Client for Bun

[中文文档](README.zh-CN.md)

A powerful Model Context Protocol (MCP) client implementation for Bun with CLI tools, supporting multiple transport modes and binary distribution.

### Core Library
- **Multi-transport support**: Stdio, SSE, and Streamable HTTP
- **Type-safe**: Full TypeScript support with Zod validation
- **Factory pattern**: Simple client creation for different transports
- **Tool management**: Automatic tool discovery and validation

### CLI Tool
- **Binary executable**: Standalone CLI with no runtime dependencies
- **Server management**: Add, list, and remove MCP servers
- **Tool discovery**: List available tools on any server
- **Tool execution**: Call tools with arguments and formatted output
- **Configuration persistence**: Servers saved in `~/.mcp-cli/config.json`

## 📦 Installation

### Quick Start

```bash
# Clone the repository
git clone https://github.com/justinwongcn/bun-mcp-cli
cd bun-mcp-cli

# Install dependencies
bun install

# Build the CLI binary
bun run build:cli

# The binary will be created as:
# - mcp-cli.exe (Windows)
# - mcp-cli (Linux/Mac)
```

### Optional: Add to PATH

**Windows:**
```powershell
# Copy to System32 for global access
cp mcp-cli.exe C:\Windows\System32\
```

**Linux/Mac:**
```bash
# Copy to /usr/local/bin
sudo cp mcp-cli /usr/local/bin/
chmod +x /usr/local/bin/mcp-cli
```

## 🛠️ CLI Usage

### Help

```bash
# Show help message
mcp-cli help
```

### Add Server

```bash
# Stdio transport (local process)
mcp-cli add time stdio --command uvx --args mcp-server-time

# SSE transport (server-sent events)
mcp-cli add gitmcp sse --url https://gitmcp.io/modelcontextprotocol/typescript-sdk

# Streamable HTTP transport
mcp-cli add context7 streamable-http --url https://mcp.context7.com/mcp

# With headers
mcp-cli add myserver streamable-http \
  --url https://example.com/mcp \
  --header "Authorization=Bearer token123"

# With environment variables
mcp-cli add myserver stdio \
  --command python \
  --args "server.py,--port,8080" \
  --env "PYTHONPATH=/app/modules,DEBUG=1"
```

### List Servers

```bash
# List all configured servers
mcp-cli list

# Output:
# 📦 time (stdio)
#    Command: uvx mcp-server-time
#
# 📦 context7 (streamable-http)
#    URL: https://mcp.context7.com/mcp
#
# 📦 gitmcp (sse)
#    URL: https://gitmcp.io/modelcontextprotocol/typescript-sdk
```

### List Tools

```bash
# List tools on a server
mcp-cli tools time
mcp-cli tools context7
mcp-cli tools gitmcp
```

### Call Tools

```bash
# Call with simple arguments
mcp-cli call time get_current_time --timezone Asia/Shanghai

# Call with multiple arguments
mcp-cli call time convert_time \
  --source_timezone Asia/Tokyo \
  --time "14:30" \
  --target_timezone America/Los_Angeles

# Call with JSON arguments
mcp-cli call context7 resolve-library-id \
  --query Express \
  --libraryName express

# Call GitMCP
mcp-cli call gitmcp search_typescript_sdk_docs \
  --query "Client class usage"
```

### Remove Server

```bash
# Remove a server
mcp-cli remove time
mcp-cli rm context7
```

### Complete Workflow Example

```bash
# 1. Add a time server
mcp-cli add time stdio --command uvx --args mcp-server-time

# 2. Add Context7 for documentation
mcp-cli add context7 streamable-http --url https://mcp.context7.com/mcp

# 3. Add GitMCP for SDK docs
mcp-cli add gitmcp sse --url https://gitmcp.io/modelcontextprotocol/typescript-sdk

# 4. List all servers
mcp-cli list

# 5. Check available tools
mcp-cli tools time
mcp-cli tools context7
mcp-cli tools gitmcp

# 6. Use the tools
mcp-cli call time get_current_time --timezone Asia/Shanghai
mcp-cli call context7 resolve-library-id --query React --libraryName react
mcp-cli call gitmcp search_typescript_sdk_code --query StdioClientTransport

# 7. Remove a server when done
mcp-cli remove time
```

## 💻 Library Usage

### Quick Start

```typescript
import { MCPClientFactory, ToolManager } from './src/index.js';

async function main() {
  // Create a client based on your transport type
  const client = MCPClientFactory.createStdioClient(
    'my-app',
    '1.0.0',
    {
      command: 'node',
      args: ['./mcp-server.js'],
    }
  );

  // Connect to the server
  await client.connect();

  // List available tools
  const tools = await client.listTools();
  console.log('Available tools:', tools);

  // Call a tool
  const result = await client.callTool('my-tool', { param: 'value' });
  console.log('Tool result:', result);

  // Disconnect when done
  await client.disconnect();
}

main().catch(console.error);
```

### Transport Examples

#### Stdio Transport (Local Server)

```typescript
import { MCPClientFactory } from './src/index.js';

const stdioClient = MCPClientFactory.createStdioClient(
  'my-app',
  '1.0.0',
  {
    command: 'python',
    args: ['./server.py'],
    env: {
      PYTHONPATH: '/path/to/python/modules',
    },
  }
);

await stdioClient.connect();
```

#### SSE Transport (Server-Sent Events)

```typescript
import { MCPClientFactory } from './src/index.js';

const sseClient = MCPClientFactory.createSSEClient(
  'my-app',
  '1.0.0',
  {
    url: 'http://localhost:3000/sse',
    headers: {
      'Authorization': 'Bearer your-auth-token',
      'X-Custom-Header': 'custom-value',
    },
  }
);

await sseClient.connect();
```

#### Streamable HTTP Transport

```typescript
import { MCPClientFactory } from './src/index.js';

const httpClient = MCPClientFactory.createStreamableHTTPClient(
  'my-app',
  '1.0.0',
  {
    url: 'http://localhost:3000/mcp',
    headers: {
      'Authorization': 'Bearer your-auth-token',
    },
    reconnectionOptions: {
      maxRetries: 5,
      retryDelay: 2000,
    },
  }
);

await httpClient.connect();
```

### Tool Manager

```typescript
import { ToolManager } from './src/tools/tool-manager.js';

const toolManager = new ToolManager();

// Load tools from a connected client
// toolManager.addTools(await client.listTools());

// Get all available tools
const tools = toolManager.getAllTools();
console.log('Tools:', tools.map(t => t.name));

// Validate arguments before calling a tool
try {
  const validatedArgs = toolManager.validateArgs('tool-name', userArgs);
  const result = await client.callTool('tool-name', validatedArgs);
} catch (error) {
  console.error('Invalid arguments:', error);
}
```

## 📋 Supported MCP Servers

### Stdio Transport

| Server | Installation |
|--------|--------------|
| **time** | `mcp-cli add time stdio --command uvx --args mcp-server-time` |
| **filesystem** | `mcp-cli add filesystem stdio --command npx --args mcp-server-filesystem` |
| **github** | `mcp-cli add github stdio --command npx --args mcp-server-github` |
| **postgres** | `mcp-cli add postgres stdio --command npx --args mcp-server-postgres` |

### SSE Transport

| Server | Installation |
|--------|--------------|
| **GitMCP (TypeScript SDK)** | `mcp-cli add gitmcp sse --url https://gitmcp.io/modelcontextprotocol/typescript-sdk` |
| **GitMCP (Python SDK)** | `mcp-cli add gitmcp-python sse --url https://gitmcp.io/modelcontextprotocol/python-sdk` |

### Streamable HTTP Transport

| Server | Installation |
|--------|--------------|
| **Context7** | `mcp-cli add context7 streamable-http --url https://mcp.context7.com/mcp` |
| **Custom servers** | `mcp-cli add myserver streamable-http --url https://example.com/mcp` |

## 📁 Project Structure

```
bun-mcp-cli/
├── mcp-cli.exe              # CLI binary executable
├── CLI_README.md            # CLI documentation
├── README.md                # English documentation
├── README.zh-CN.md          # 中文文档
├── package.json             # Dependencies and scripts
├── tsconfig.json            # TypeScript configuration
├── src/
│   ├── index.ts             # Library entry point
│   ├── cli/
│   │   ├── index.ts         # CLI entry point
│   │   ├── commands.ts      # Command handlers
│   │   └── config.ts        # Configuration management
│   ├── clients/
│   │   ├── index.ts         # Client exports
│   │   ├── base-client.ts   # Abstract base class
│   │   ├── stdio-client.ts  # Stdio transport
│   │   ├── sse-client.ts    # SSE transport
│   │   └── streamable-http-client.ts  # HTTP transport
│   └── tools/
│       └── tool-manager.ts  # Tool discovery and validation
├── examples/
│   ├── context7-demo.ts     # Context7 usage example
│   ├── gitmcp-sse-demo.ts   # GitMCP SSE example
│   ├── time-stdio-demo.ts   # Time server example
│   └── comprehensive-example.ts  # Complete example
└── dist/                    # Compiled output
```

## 🔧 API Reference

### Client Classes

| Class | Transport | Description |
|-------|-----------|-------------|
| `StdioMCPClient` | Stdio | Local process communication |
| `SSEMCPClient` | SSE | Server-sent events |
| `StreamableHTTPMCPClient` | HTTP | Full-duplex HTTP |

### BaseMCPClient Methods

- `connect()` - Connect to the server (implement in subclass)
- `disconnect()` - Disconnect from the server
- `isConnected()` - Check connection status
- `listTools()` - Get available tools
- `callTool(name, args)` - Call a tool with arguments
- `getClient()` - Access the underlying MCP client

### ToolManager Methods

- `addTool(tool)` - Add a single tool
- `addTools(tools)` - Add multiple tools
- `getTool(name)` - Get tool by name
- `getAllTools()` - Get all tools
- `hasTool(name)` - Check if tool exists
- `validateArgs(name, args)` - Validate arguments against schema
- `getToolNames()` - Get all tool names

### Factory Methods

```typescript
// Stdio client
MCPClientFactory.createStdioClient(name, version, config)

// SSE client
MCPClientFactory.createSSEClient(name, version, config)

// Streamable HTTP client
MCPClientFactory.createStreamableHTTPClient(name, version, config)
```

## 📝 Configuration

### CLI Configuration File

Location: `~/.mcp-cli/config.json`

```json
{
  "version": "1.0.0",
  "servers": {
    "time": {
      "name": "time",
      "transport": "stdio",
      "command": "uvx",
      "args": ["mcp-server-time"]
    },
    "context7": {
      "name": "context7",
      "transport": "streamable-http",
      "url": "https://mcp.context7.com/mcp"
    },
    "gitmcp": {
      "name": "gitmcp",
      "transport": "sse",
      "url": "https://gitmcp.io/modelcontextprotocol/typescript-sdk"
    }
  }
}
```

## 🧪 Testing

```bash
# Run the CLI help
mcp-cli help

# Test with time server
mcp-cli add time stdio --command uvx --args mcp-server-time
mcp-cli call time get_current_time --timezone Asia/Shanghai

# Test with Context7
mcp-cli add context7 streamable-http --url https://mcp.context7.com/mcp
mcp-cli tools context7

# Test with GitMCP
mcp-cli add gitmcp sse --url https://gitmcp.io/modelcontextprotocol/typescript-sdk
mcp-cli call gitmcp search_typescript_sdk_code --query Client
```

## 🐳 Docker

### Build Image

```dockerfile
FROM oven/bun:1-alpine AS builder

WORKDIR /app
COPY package.json ./
RUN bun install

COPY src/ ./src/
RUN bun run build:cli

FROM alpine:latest
COPY --from=builder /app/mcp-cli /usr/local/bin/
ENTRYPOINT ["mcp-cli"]
```

### Run

```bash
# Build
docker build -t mcp-cli .

# Run
docker run --rm mcp-cli help

# With volume for configuration
docker run --rm -v ~/.mcp-cli:/root/.mcp-cli mcp-cli list
```

## 🏗️ Building

```bash
# Build TypeScript
bun run build

# Build CLI binary
bun run build:cli

# Build and run in watch mode
bun run dev

# Run examples
bun run examples/time-stdio-demo.ts
bun run examples/context7-demo.ts
bun run examples/gitmcp-sse-demo.ts
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Model Context Protocol](https://modelcontextprotocol.io)
- [Bun](https://bun.sh)
- [TypeScript](https://www.typescriptlang.org)
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)

## 📞 Support

- 📧 Issues: [GitHub Issues](https://github.com/justinwongcn/bun-mcp-cli/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/justinwongcn/bun-mcp-cli/discussions)

---

**Built with ❤️ by John Wong using Bun and TypeScript**
