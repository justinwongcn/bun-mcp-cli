import { SSEClientTransport } from '@modelcontextprotocol/sdk/client/sse.js';
import { BaseMCPClient } from './base-client.js';

/**
 * Configuration for SSE transport.
 */
export interface SSEConfig {
  /** The URL of the MCP SSE endpoint */
  url: string;
  /** Additional headers to include in requests */
  headers?: Record<string, string>;
}

/**
 * MCP client using SSE transport for server-sent events communication.
 */
export class SSEMCPClient extends BaseMCPClient {
  private transport: SSEClientTransport | null = null;
  private config: SSEConfig;

  constructor(name: string, version: string, config: SSEConfig) {
    super(name, version);
    this.config = config;
  }

  /**
   * Connect to the MCP server via SSE.
   */
  async connect(): Promise<void> {
    if (this.connected) {
      console.log('Already connected to MCP server');
      return;
    }

    console.log(`Connecting to MCP server via SSE: ${this.config.url}`);
    
    this.transport = new SSEClientTransport(
      new URL(this.config.url),
      {
        requestInit: {
          headers: this.config.headers || {},
        },
      }
    );

    await this.client.connect(this.transport);
    this.connected = true;
    console.log('Connected to MCP server via SSE');
  }

  /**
   * Get the SSE configuration.
   */
  getConfig(): SSEConfig {
    return this.config;
  }
}
