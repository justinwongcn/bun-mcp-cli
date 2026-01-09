import { StdioMCPClient, StdioConfig } from './clients/stdio-client.js';
import { SSEMCPClient, SSEConfig } from './clients/sse-client.js';
import { StreamableHTTPMCPClient, StreamableHTTPConfig } from './clients/streamable-http-client.js';
import { ToolManager } from './tools/tool-manager.js';

/**
 * Factory for creating MCP clients with different transport types.
 */
export class MCPClientFactory {
  /**
   * Create a Stdio MCP client.
   * @param name - Client name
   * @param version - Client version
   * @param config - Stdio transport configuration
   * @returns StdioMCPClient instance
   */
  static createStdioClient(
    name: string,
    version: string,
    config: StdioConfig
  ): StdioMCPClient {
    return new StdioMCPClient(name, version, config);
  }

  /**
   * Create an SSE MCP client.
   * @param name - Client name
   * @param version - Client version
   * @param config - SSE transport configuration
   * @returns SSEMCPClient instance
   */
  static createSSEClient(
    name: string,
    version: string,
    config: SSEConfig
  ): SSEMCPClient {
    return new SSEMCPClient(name, version, config);
  }

  /**
   * Create a Streamable HTTP MCP client.
   * @param name - Client name
   * @param version - Client version
   * @param config - Streamable HTTP transport configuration
   * @returns StreamableHTTPMCPClient instance
   */
  static createStreamableHTTPClient(
    name: string,
    version: string,
    config: StreamableHTTPConfig
  ): StreamableHTTPMCPClient {
    return new StreamableHTTPMCPClient(name, version, config);
  }
}

/**
 * Unified MCP client interface for all transport types.
 */
export type MCPClient = StdioMCPClient | SSEMCPClient | StreamableHTTPMCPClient;

// Export all client classes
export { StdioMCPClient, SSEMCPClient, StreamableHTTPMCPClient };

// Export tool manager
export { ToolManager };

// Export configurations
export type { StdioConfig, SSEConfig, StreamableHTTPConfig };

/**
 * Example usage and demonstration function.
 */
async function demonstrate() {
  console.log('=== MCP Client Demo ===\n');

  // Example 1: Stdio Client
  console.log('1. Stdio Client Example:');
  const stdioClient = MCPClientFactory.createStdioClient(
    'demo-client',
    '1.0.0',
    {
      command: 'node',
      args: ['./path-to-mcp-server.js'],
    }
  );
  console.log('✓ Stdio client created:', stdioClient.constructor.name);

  // Example 2: SSE Client
  console.log('2. SSE Client Example:');
  const sseClient = MCPClientFactory.createSSEClient(
    'demo-client',
    '1.0.0',
    {
      url: 'http://localhost:3000/sse',
      headers: {
        'Authorization': 'Bearer your-token',
      },
    }
  );
  console.log('✓ SSE client created:', sseClient.constructor.name);

  // Example 3: Streamable HTTP Client
  console.log('3. Streamable HTTP Client Example:');
  const httpClient = MCPClientFactory.createStreamableHTTPClient(
    'demo-client',
    '1.0.0',
    {
      url: 'http://localhost:3000/mcp',
      headers: {
        'Authorization': 'Bearer your-token',
      },
      reconnectionOptions: {
        maxRetries: 3,
        retryDelay: 1000,
      },
    }
  );
  console.log('✓ HTTP client created:', httpClient.constructor.name);

  // Example 4: Tool Manager
  console.log('4. Tool Manager Example:');
  const toolManager = new ToolManager();
  
  // Load tools (in real usage, this would come from a connected client)
  // await toolManager.loadTools(client);
  
  console.log('✓ Tool manager created');
  console.log('Available tools:', toolManager.getToolNames());

  console.log('\n=== Demo Complete ===');
}

// Run demo if this file is executed directly
demonstrate().catch(console.error);
