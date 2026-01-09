# MCP CLI - Command-Line Interface

A powerful command-line tool for managing and using MCP (Model Context Protocol) servers.

## 🚀 Features

- **Add MCP servers**: Configure stdio, SSE, and Streamable HTTP transports
- **List servers**: View all configured MCP servers
- **Discover tools**: List available tools on any server
- **Call tools**: Execute tools with arguments
- **Binary executable**: Standalone CLI tool with no dependencies

## 📦 Installation

### From Source

```bash
# Clone the repository
cd mcp-client-bun

# Build the binary
bun run build:cli

# The binary will be created as: mcp-cli.exe (Windows) or mcp-cli (Linux/Mac)

# Optional: Add to PATH
# On Windows:
#   cp mcp-cli.exe C:\Windows\System32\

# On Linux/Mac:
#   cp mcp-cli /usr/local/bin/
```

### From npm (Coming Soon)

```bash
npm install -g mcp-client-bun
```

## 🛠️ Usage

### Quick Start

```bash
# Show help
mcp-cli help

# Add a server
mcp-cli add <name> <transport> [options]

# List configured servers
mcp-cli list

# List tools on a server
mcp-cli tools <server-name>

# Call a tool
mcp-cli call <server-name> <tool-name> [args]
```

### Commands

#### Add Server

```bash
# Stdio transport (local process)
mcp-cli add time stdio --command uvx --args mcp-server-time

# SSE transport (server-sent events)
mcp-cli add gitmcp sse --url https://gitmcp.io/modelcontextprotocol/typescript-sdk

# Streamable HTTP transport
mcp-cli add context7 streamable-http --url https://mcp.context7.com/mcp

# With headers
mcp-cli add myserver streamable-http --url https://example.com/mcp --header "Authorization=Bearer token123"
```

#### List Servers

```bash
# List all configured servers
mcp-cli list

# Output:
# 📦 time (stdio)
#    Command: uvx mcp-server-time
#
# 📦 context7 (streamable-http)
#    URL: https://mcp.context7.com/mcp
```

#### List Tools

```bash
# List tools on a server
mcp-cli tools time
mcp-cli tools context7
mcp-cli tools gitmcp
```

#### Call Tools

```bash
# Call with simple arguments
mcp-cli call time get_current_time --timezone Asia/Shanghai

# Call with multiple arguments
mcp-cli call time convert_time --source_timezone Asia/Tokyo --time "14:30" --target_timezone America/Los_Angeles

# Call with JSON arguments
mcp-cli call context7 resolve-library-id --query Express --libraryName express
```

#### Remove Server

```bash
# Remove a server
mcp-cli remove time
mcp-cli rm context7
```

## 📋 Examples

### Complete Workflow

```bash
# 1. Add a time server
mcp-cli add time stdio --command uvx --args mcp-server-time

# 2. List configured servers
mcp-cli list

# 3. See what tools are available
mcp-cli tools time

# 4. Get current time in Shanghai
mcp-cli call time get_current_time --timezone Asia/Shanghai

# 5. Convert time between timezones
mcp-cli call time convert_time \
  --source_timezone Europe/London \
  --time 12:00 \
  --target_timezone Asia/Shanghai
```

### Multiple Servers

```bash
# Add multiple MCP servers
mcp-cli add time stdio --command uvx --args mcp-server-time
mcp-cli add context7 streamable-http --url https://mcp.context7.com/mcp
mcp-cli add gitmcp sse --url https://gitmcp.io/modelcontextprotocol/typescript-sdk

# List all servers
mcp-cli list

# Use each server
mcp-cli call time get_current_time --timezone UTC
mcp-cli tools context7
mcp-cli call gitmcp search_typescript_sdk_docs --query "Client class"
```

## 📁 Configuration

Configuration is stored in `~/.mcp-cli/config.json`:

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
    }
  }
}
```

## 🌐 Supported MCP Servers

### Stdio Transport

- **time**: `mcp-cli add time stdio --command uvx --args mcp-server-time`
- **filesystem**: `mcp-cli add filesystem stdio --command npx --args mcp-server-filesystem`
- **github**: `mcp-cli add github stdio --command npx --args mcp-server-github`

### SSE Transport

- **GitMCP**: `mcp-cli add gitmcp sse --url https://gitmcp.io/modelcontextprotocol/typescript-sdk`
- **Custom SSE servers**: `mcp-cli add myserver sse --url https://example.com/sse`

### Streamable HTTP Transport

- **Context7**: `mcp-cli add context7 streamable-http --url https://mcp.context7.com/mcp`
- **Custom HTTP servers**: `mcp-cli add myserver streamable-http --url https://example.com/mcp`

## 🔧 Options

### Stdio Options

| Option | Description |
|--------|-------------|
| `--command` | Command to execute |
| `--args` | Comma-separated arguments |
| `--env` | Comma-separated environment variables (KEY=value) |

### SSE/Streamable HTTP Options

| Option | Description |
|--------|-------------|
| `--url` | Server URL |
| `--header` | Authorization header (can be used multiple times) |

### Call Options

| Option | Description |
|--------|-------------|
| `--<arg-name>` | Tool argument (JSON or string) |

## 🐳 Docker

### Build Binary in Docker

```dockerfile
FROM oven/bun:1-alpine

WORKDIR /app
COPY package.json ./
RUN bun install

COPY src/ ./src/
RUN bun run build:cli

FROM alpine:latest
COPY --from=0 /app/mcp-cli /usr/local/bin/
ENTRYPOINT ["mcp-cli"]
```

### Run

```bash
docker build -t mcp-cli .
docker run --rm mcp-cli help
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

MIT License - feel free to use this in your projects!

## 🙏 Acknowledgments

- [Model Context Protocol](https://modelcontextprotocol.io)
- [Bun](https://bun.sh)
- [TypeScript](https://www.typescriptlang.org)
