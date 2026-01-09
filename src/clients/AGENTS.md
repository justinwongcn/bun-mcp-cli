# Clients Module - Transport Implementations

**Parent:** `./AGENTS.md`

## OVERVIEW

Transport layer implementations for MCP client. Three transport types: Stdio, SSE, and Streamable HTTP.

## STRUCTURE

```
clients/
├── base-client.ts              # Abstract base class
├── stdio-client.ts             # Local process communication
├── sse-client.ts               # Server-sent events
└── streamable-http-client.ts   # Full-duplex HTTP
```

## WHERE TO LOOK

| Task | File | Notes |
|------|------|-------|
| Common logic | `base-client.ts` | `listTools()`, `callTool()`, disconnect |
| Stdio transport | `stdio-client.ts` | `StdioClientTransport` |
| SSE transport | `sse-client.ts` | `SSEClientTransport` |
| HTTP transport | `streamable-http-client.ts` | `StreamableHTTPClientTransport` |

## CODE MAP

| Symbol | Type | Role |
|--------|------|------|
| `BaseMCPClient` | abstract class | Common interface, extends SDK Client |
| `StdioMCPClient` | class | Implements stdio transport |
| `SSEMCPClient` | class | Implements SSE transport |
| `StreamableHTTPMCPClient` | class | Implements HTTP transport |

## TRANSPORT SELECTION

| Transport | Use When | Config Key |
|-----------|----------|------------|
| Stdio | Local MCP servers | `command`, `args`, `env` |
| SSE | Real-time streaming | `url`, `headers` |
| StreamableHTTP | Full-duplex HTTP | `url`, `headers`, `reconnectionOptions` |

## CONVENTIONS (DIFFERENT FROM PARENT)

- **Constructor signature**: `(name, version, config)` for all clients
- **Connection pattern**: Check `this.connected` before connecting
- **Transport storage**: Private nullable field, set in `connect()`
- **Logging prefix**: Includes transport type in connect messages

## ANTI-PATTERNS

- Never call `connect()` twice without `disconnect()`
- Don't store transport after disconnect
- Always handle `this.connected` flag in connect methods

## PATTERNS

```typescript
// All transports follow this pattern:
class XxxMCPClient extends BaseMCPClient {
  private transport: XxxTransport | null = null;
  private config: XxxConfig;

  async connect(): Promise<void> {
    if (this.connected) return;
    this.transport = new XxxTransport(...);
    await this.client.connect(this.transport);
    this.connected = true;
  }
}
```
