import { Client } from '@modelcontextprotocol/sdk/client/index.js';

/**
 * Abstract base class for all MCP client implementations.
 * Provides common functionality for connecting, disconnecting, and tool management.
 */
export abstract class BaseMCPClient {
  protected client: Client;
  protected connected: boolean = false;

  constructor(name: string, version: string) {
    this.client = new Client(
      {
        name,
        version,
      },
      {
        capabilities: {},
      }
    );
  }

  /**
   * Connect to the MCP server.
   * Must be implemented by subclasses based on transport type.
   */
  abstract connect(): Promise<void>;

  /**
   * Disconnect from the MCP server.
   */
  async disconnect(): Promise<void> {
    if (this.connected) {
      await this.client.close();
      this.connected = false;
      console.log('Disconnected from MCP server');
    }
  }

  /**
   * Check if the client is connected.
   */
  isConnected(): boolean {
    return this.connected;
  }

  /**
   * List all available tools from the server.
   */
  async listTools() {
    if (!this.connected) {
      throw new Error('Not connected to MCP server');
    }

    return await this.client.listTools();
  }

  /**
   * Call a tool by name with the given arguments.
   * @param name - The name of the tool to call
   * @param args - The arguments to pass to the tool
   * @returns The result from the tool call
   */
  async callTool(name: string, args: Record<string, unknown> = {}) {
    if (!this.connected) {
      throw new Error('Not connected to MCP server');
    }

    return await this.client.callTool({ name, arguments: args });
  }

  /**
   * Get the underlying MCP client instance for advanced usage.
   */
  getClient(): Client {
    return this.client;
  }
}
