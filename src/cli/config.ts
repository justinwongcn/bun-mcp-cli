/**
 * MCP Configuration Management
 */

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { homedir } from 'os';
import { join, dirname } from 'path';

export interface MCPConfig {
  name: string;
  transport: 'stdio' | 'sse' | 'streamable-http';
  command?: string;
  args?: string[];
  env?: Record<string, string>;
  url?: string;
  headers?: Record<string, string>;
}

interface MCPConfigFile {
  version: string;
  servers: Record<string, MCPConfig>;
}

const DEFAULT_CONFIG_PATH = join(homedir(), '.mcp-cli', 'config.json');

export class MCPConfigManager {
  private configPath: string;
  private config: MCPConfigFile;

  constructor(configPath?: string) {
    this.configPath = configPath || DEFAULT_CONFIG_PATH;
    this.config = {
      version: '1.0.0',
      servers: {},
    };
    this.load();
  }

  private load(): void {
    if (existsSync(this.configPath)) {
      try {
        const content = readFileSync(this.configPath, 'utf-8');
        this.config = JSON.parse(content);
      } catch (error) {
        console.error('Failed to load config, using default:', error instanceof Error ? error.message : error);
        this.config = {
          version: '1.0.0',
          servers: {},
        };
      }
    }
  }

  save(): void {
    const dir = dirname(this.configPath);
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }
    
    writeFileSync(this.configPath, JSON.stringify(this.config, null, 2));
  }

  addServer(name: string, serverConfig: MCPConfig): void {
    this.config.servers[name] = serverConfig;
    this.save();
    console.log(`✅ Added MCP server: ${name}`);
  }

  removeServer(name: string): boolean {
    if (this.config.servers[name]) {
      delete this.config.servers[name];
      this.save();
      console.log(`✅ Removed MCP server: ${name}`);
      return true;
    }
    return false;
  }

  getServer(name: string): MCPConfig | undefined {
    return this.config.servers[name];
  }

  listServers(): Record<string, MCPConfig> {
    return this.config.servers;
  }

  getServerNames(): string[] {
    return Object.keys(this.config.servers);
  }

  static getDefaultConfigPath(): string {
    return DEFAULT_CONFIG_PATH;
  }
}
