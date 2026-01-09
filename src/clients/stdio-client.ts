import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { BaseMCPClient } from './base-client.js';

/**
 * Configuration for Stdio transport.
 */
export interface StdioConfig {
  /** The command to run */
  command: string;
  /** Arguments to pass to the command */
  args?: string[];
  /** Environment variables */
  env?: Record<string, string>;
}

/**
 * MCP client using stdio transport for local process communication.
 */
export class StdioMCPClient extends BaseMCPClient {
  private transport: StdioClientTransport | null = null;
  private config: StdioConfig;

  constructor(name: string, version: string, config: StdioConfig) {
    super(name, version);
    this.config = config;
  }

  /**
   * Connect to the MCP server via stdio.
   */
  async connect(): Promise<void> {
    if (this.connected) {
      console.log('Already connected to MCP server');
      return;
    }

    console.log(`Starting MCP server with command: ${this.config.command}`);
    
    this.transport = new StdioClientTransport({
      command: this.config.command,
      args: this.config.args,
      env: this.config.env,
    });

    await this.client.connect(this.transport);
    this.connected = true;
    console.log('Connected to MCP server via stdio');
  }

  /**
   * Get the stdio transport configuration.
   */
  getConfig(): StdioConfig {
    return this.config;
  }
}
