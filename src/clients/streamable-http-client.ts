import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { BaseMCPClient } from './base-client.js';

/**
 * Configuration for Streamable HTTP transport.
 */
export interface StreamableHTTPConfig {
  /** The URL of the MCP HTTP endpoint */
  url: string;
  /** Additional headers to include in requests */
  headers?: Record<string, string>;
  /** Options for reconnection behavior */
  reconnectionOptions?: {
    /** Maximum number of reconnection attempts */
    maxRetries?: number;
    /** Delay between reconnection attempts in milliseconds */
    retryDelay?: number;
  };
}

/**
 * MCP client using Streamable HTTP transport for full-duplex HTTP communication.
 */
export class StreamableHTTPMCPClient extends BaseMCPClient {
  private transport: StreamableHTTPClientTransport | null = null;
  private config: StreamableHTTPConfig;

  constructor(name: string, version: string, config: StreamableHTTPConfig) {
    super(name, version);
    this.config = config;
  }

  /**
   * Connect to the MCP server via Streamable HTTP.
   */
  async connect(): Promise<void> {
    if (this.connected) {
      console.log('Already connected to MCP server');
      return;
    }

    console.log(`Connecting to MCP server via Streamable HTTP: ${this.config.url}`);
    
    const requestInit: RequestInit = {
      headers: this.config.headers || {},
    };

    this.transport = new StreamableHTTPClientTransport(
      new URL(this.config.url),
      {
        requestInit,
      }
    );

    await this.client.connect(this.transport);
    this.connected = true;
    console.log('Connected to MCP server via Streamable HTTP');
  }

  /**
   * Get the Streamable HTTP configuration.
   */
  getConfig(): StreamableHTTPConfig {
    return this.config;
  }
}
