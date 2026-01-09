/**
 * Comprehensive usage example for MCP Client
 * 
 * This example demonstrates:
 * 1. Connecting to different transport types
 * 2. Listing and calling tools
 * 3. Error handling
 * 4. Tool validation with ToolManager
 */

import { MCPClientFactory, ToolManager } from '../src/index.js';

async function comprehensiveExample() {
  console.log('=== Comprehensive MCP Client Example ===\n');

  try {
    // Example 1: Stdio Transport
    console.log('1. Using Stdio Transport');
    console.log('   Creating stdio client...');
    
    const stdioClient = MCPClientFactory.createStdioClient(
      'my-app',
      '1.0.0',
      {
        command: 'node',
        args: ['./examples/mock-server.js'],
        env: {
          NODE_ENV: 'development',
        },
      }
    );

    console.log('   Connecting to MCP server...');
    await stdioClient.connect();
    
    console.log('   Listing available tools...');
    const stdioTools = await stdioClient.listTools();
    console.log(`   Found ${stdioTools.length} tools`);
    
    // Example 2: Using Tool Manager
    console.log('\n2. Using Tool Manager');
    const toolManager = new ToolManager();
    toolManager.addTools(stdioTools);
    
    console.log('   Available tools:', toolManager.getToolNames());
    
    // Example 3: Tool Validation
    if (toolManager.hasTool('calculate')) {
      console.log('\n3. Tool Validation Example');
      try {
        const validArgs = toolManager.validateArgs('calculate', {
          operation: 'add',
          a: 5,
          b: 3,
        });
        console.log('   ✓ Validated arguments:', validArgs);
        
        // Call the tool (uncomment when connected to a real server)
        // const result = await stdioClient.callTool('calculate', validArgs);
        // console.log('   Tool result:', result);
      } catch (error) {
        console.error('   ✗ Validation failed:', error);
      }
    }

    // Example 4: Error Handling
    console.log('\n4. Error Handling Example');
    
    // Try to call tool without connecting
    const disconnectedClient = MCPClientFactory.createStdioClient(
      'test',
      '1.0.0',
      { command: 'echo' }
    );
    
    try {
      await disconnectedClient.listTools();
    } catch (error) {
      console.log('   ✓ Caught expected error:', (error as Error).message);
    }

    // Example 5: HTTP Transport
    console.log('\n5. HTTP Transport Configuration');
    const httpClient = MCPClientFactory.createStreamableHTTPClient(
      'my-http-app',
      '1.0.0',
      {
        url: 'http://localhost:3000/mcp',
        headers: {
          'Authorization': 'Bearer my-token',
          'X-Custom-Header': 'custom-value',
        },
        reconnectionOptions: {
          maxRetries: 3,
          retryDelay: 2000,
        },
      }
    );
    console.log('   ✓ HTTP client configured');
    
    console.log('\n=== All Examples Completed Successfully ===');

  } catch (error) {
    console.error('Example failed:', error);
  }
}

// Run the example
comprehensiveExample().catch(console.error);
