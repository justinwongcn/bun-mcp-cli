/**
 * CLI Command Handlers
 */

import { 
  StdioMCPClient, 
  SSEMCPClient, 
  StreamableHTTPMCPClient 
} from '../clients/index.js';
import { MCPConfig, MCPConfigManager } from './config.js';

/**
 * Result interface for listTools operation
 */
interface ToolResult {
  tools?: Array<{
    name: string;
    description?: string;
    inputSchema?: {
      type: string;
      properties?: Record<string, unknown>;
      required?: string[];
    };
  }>;
}

/**
 * Result interface for callTool operation
 */
interface CallToolResult {
  content?: Array<{
    type: string;
    text?: string;
  }>;
  isError?: boolean;
}

export class CLICommands {
  private configManager: MCPConfigManager;

  constructor(configPath?: string) {
    this.configManager = new MCPConfigManager(configPath);
  }

  /**
   * Add a new MCP server configuration
   */
  async addServer(
    name: string,
    transport: 'stdio' | 'sse' | 'streamable-http',
    options: {
      command?: string;
      args?: string[];
      env?: Record<string, string>;
      url?: string;
      headers?: Record<string, string>;
    }
  ): Promise<void> {
    const config: MCPConfig = {
      name,
      transport,
      ...options,
    };

    this.configManager.addServer(name, config);
  }

  /**
   * Remove an MCP server configuration
   */
  removeServer(name: string): void {
    const removed = this.configManager.removeServer(name);
    if (!removed) {
      console.log(`❌ Server not found: ${name}`);
    }
  }

  /**
   * List all configured servers
   */
  listServers(): void {
    const servers = this.configManager.listServers();
    const names = this.configManager.getServerNames();

    if (names.length === 0) {
      console.log('No MCP servers configured.\n');
      console.log('Usage:');
      console.log('  mcp-cli add <name> <transport> [options]');
      console.log('  mcp-cli add time stdio --command uvx --args mcp-server-time');
      console.log('  mcp-cli add context7 streamable-http --url https://mcp.context7.com/mcp');
      return;
    }

    console.log('Configured MCP Servers:\n');
    names.forEach(name => {
      const config = servers[name]!;
      console.log(`📦 ${name} (${config.transport})`);
      if (config.transport === 'stdio') {
        console.log(`   Command: ${config.command} ${config.args?.join(' ') || ''}`);
      } else {
        console.log(`   URL: ${config.url}`);
      }
      console.log('');
    });
  }

  /**
   * List tools for a server
   */
  async listTools(serverName: string): Promise<void> {
    const config = this.configManager.getServer(serverName);
    if (!config) {
      console.log(`❌ Server not found: ${serverName}`);
      return;
    }

    const client = this.createClient(config);
    
    try {
      await client.connect();
      console.log(`\n📋 Tools for ${serverName}:\n`);
      
      const result = await client.listTools();
      const resultObj = result as ToolResult;
      const tools = resultObj?.tools || [];
      
      if (tools.length === 0) {
        console.log('No tools available.');
        return;
      }

      tools.forEach((tool, index) => {
        console.log(`${index + 1}. ${tool.name}`);
        if (tool.description) {
          const desc = tool.description.length > 100 
            ? tool.description.substring(0, 100) + '...'
            : tool.description;
          console.log(`   └─ ${desc}`);
        }
      });
      console.log('');

    } catch (error) {
      console.error(`Failed to connect to ${serverName}:`, error instanceof Error ? error.message : error);
    } finally {
      await client.disconnect();
    }
  }

  /**
   * Call a tool on a server
   */
  async callTool(
    serverName: string,
    toolName: string,
    args: Record<string, unknown> = {}
  ): Promise<void> {
    const config = this.configManager.getServer(serverName);
    if (!config) {
      console.log(`❌ Server not found: ${serverName}`);
      return;
    }

    const client = this.createClient(config);
    
    try {
      await client.connect();
      console.log(`\n🔧 Calling ${toolName} on ${serverName}...\n`);
      
       const result = await client.callTool(toolName, args);
       const resultObj = result as CallToolResult;
      
      // Format the result
      if (resultObj.content && resultObj.content.length > 0) {
        const firstContent = resultObj.content[0];
        if (firstContent.type === 'text' && firstContent.text) {
          try {
            // Try to parse as JSON for pretty printing
            const parsed = JSON.parse(firstContent.text);
            console.log(JSON.stringify(parsed, null, 2));
          } catch {
            console.log(firstContent.text);
          }
        } else {
          console.log(JSON.stringify(result, null, 2));
        }
      } else {
        console.log(JSON.stringify(result, null, 2));
      }
      console.log('');

    } finally {
      await client.disconnect();
    }
  }

  /**
   * Create a client based on configuration
   */
  private createClient(config: MCPConfig) {
    switch (config.transport) {
      case 'stdio':
        if (!config.command) {
          throw new Error('stdio transport requires command configuration');
        }
        return new StdioMCPClient('mcp-cli', '1.0.0', {
          command: config.command,
          args: config.args,
          env: config.env,
        });
      
      case 'sse':
        if (!config.url) {
          throw new Error('sse transport requires url configuration');
        }
        return new SSEMCPClient('mcp-cli', '1.0.0', {
          url: config.url,
          headers: config.headers,
        });
      
      case 'streamable-http':
        if (!config.url) {
          throw new Error('streamable-http transport requires url configuration');
        }
        return new StreamableHTTPMCPClient('mcp-cli', '1.0.0', {
          url: config.url,
          headers: config.headers,
        });
      
      default:
        throw new Error(`Unknown transport type: ${config.transport}`);
    }
  }
}
