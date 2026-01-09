import { z } from 'zod';

/**
 * Tool definition from MCP protocol.
 */
export interface Tool {
  name: string;
  description?: string;
  inputSchema?: {
    type: string;
    properties?: Record<string, unknown>;
    required?: string[];
  };
}

/**
 * Result from calling a tool.
 */
export interface CallToolResult {
  content: Array<{
    type: string;
    text?: string;
  }>;
  isError?: boolean;
}

/**
 * Manager for MCP tools with schema conversion and validation.
 */
export class ToolManager {
  private tools: Map<string, Tool> = new Map();
  private schemas: Map<string, z.ZodSchema> = new Map();

  /**
   * Add a tool to the manager.
   * @param tool - The tool definition from MCP
   */
  addTool(tool: Tool): void {
    this.tools.set(tool.name, tool);
    
    // Convert JSON Schema to Zod schema
    if (tool.inputSchema) {
      const zodSchema = this.jsonSchemaToZod(tool.inputSchema);
      this.schemas.set(tool.name, zodSchema);
    }
  }

  /**
   * Add multiple tools at once.
   * @param tools - Array of tool definitions
   */
  addTools(tools: Tool[]): void {
    tools.forEach(tool => this.addTool(tool));
  }

  /**
   * Get a tool by name.
   * @param name - The name of the tool
   * @returns The tool definition or undefined if not found
   */
  getTool(name: string): Tool | undefined {
    return this.tools.get(name);
  }

  /**
   * Get all tool names.
   * @returns Array of tool names
   */
  getToolNames(): string[] {
    return Array.from(this.tools.keys());
  }

  /**
   * Get all tools.
   * @returns Array of all tool definitions
   */
  getAllTools(): Tool[] {
    return Array.from(this.tools.values());
  }

  /**
   * Check if a tool exists.
   * @param name - The name of the tool
   * @returns True if the tool exists
   */
  hasTool(name: string): boolean {
    return this.tools.has(name);
  }

  /**
   * Get the Zod schema for a tool.
   * @param name - The name of the tool
   * @returns The Zod schema or undefined if not found
   */
  getSchema(name: string): z.ZodSchema | undefined {
    return this.schemas.get(name);
  }

  /**
   * Validate arguments against a tool's schema.
   * @param name - The name of the tool
   * @param args - The arguments to validate
   * @returns Validated arguments or throws an error
   */
  validateArgs(name: string, args: Record<string, unknown>): Record<string, unknown> {
    const schema = this.schemas.get(name);
    if (!schema) {
      throw new Error(`No schema found for tool: ${name}`);
    }
    return schema.parse(args);
  }

  /**
   * Clear all tools.
   */
  clear(): void {
    this.tools.clear();
    this.schemas.clear();
  }

  /**
   * Convert JSON Schema to Zod schema.
   * @param schema - The JSON Schema to convert
   * @returns The corresponding Zod schema
   */
  private jsonSchemaToZod(inputSchema: Record<string, unknown>): z.ZodSchema {
    const type = inputSchema.type as string;
    
    switch (type) {
      case 'object':
        const properties = inputSchema.properties as Record<string, unknown> || {};
        const shape: Record<string, z.ZodType> = {};
        
        for (const [key, prop] of Object.entries(properties)) {
          shape[key] = this.jsonSchemaToZod(prop as Record<string, unknown>);
        }
        
        return z.object(shape);
        
      case 'array':
        const items = inputSchema.items as Record<string, unknown>;
        return z.array(items ? this.jsonSchemaToZod(items) : z.unknown());
        
      case 'string':
        return z.string();
        
      case 'number':
        return z.number();
        
      case 'integer':
        return z.number().int();
        
      case 'boolean':
        return z.boolean();
        
      case 'null':
        return z.null();
        
      default:
        return z.unknown();
    }
  }
}
