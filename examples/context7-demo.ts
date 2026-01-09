/**
 * Context7 MCP Server Demo
 * 
 * This example demonstrates:
 * 1. Connecting to Context7 MCP server
 * 2. Discovering available tools
 * 3. Calling tools with real-world examples
 * 4. Processing and displaying results
 */

import { MCPClientFactory } from '../src/index.js';

async function context7Demo() {
  console.log('╔════════════════════════════════════════════════╗');
  console.log('║     Context7 MCP Server Connection Demo        ║');
  console.log('╚════════════════════════════════════════════════╝\n');

  // Create HTTP client for Context7
  const client = MCPClientFactory.createStreamableHTTPClient(
    'demo-app',
    '1.0.0',
    {
      url: 'https://mcp.context7.com/mcp',
      headers: {
        'User-Agent': 'MCP-Demo/1.0.0',
      },
    }
  );

  try {
    // Connect
    console.log('🌐 Connecting to Context7 MCP Server...');
    await client.connect();
    console.log('✅ Connected successfully!\n');

    // List tools
    console.log('📋 Available Tools:');
    const result = await client.listTools();
    const tools = result?.tools || [];
    tools.forEach((tool: any, index: number) => {
      console.log(`   ${index + 1}. ${tool.name}`);
      console.log(`      └─ ${tool.description?.substring(0, 100)}...`);
    });
    console.log('');

    // Demo 1: Resolve a library
    console.log('🔍 Demo 1: Resolve "React" library');
    console.log('   Calling: resolve-library-id\n');
    
    const resolveResult = await client.callTool('resolve-library-id', {
      query: 'React JavaScript UI library',
      libraryName: 'react',
    });

    const resolveContent = resolveResult.content[0]?.text || '';
    const libraryId = extractLibraryId(resolveContent);
    console.log(`   ✅ Resolved Library ID: ${libraryId}\n`);

    // Demo 2: Query documentation
    console.log('📚 Demo 2: Query React documentation');
    console.log(`   Using Library ID: ${libraryId}`);
    console.log('   Query: "React useEffect hook example"\n');

    const docsResult = await client.callTool('query-docs', {
      libraryId: libraryId,
      query: 'useEffect hook with examples and cleanup',
    });

    const docsContent = docsResult.content[0]?.text || '';
    const truncatedDocs = docsContent.substring(0, 400) + '...\n';
    console.log('   ✅ Documentation retrieved:');
    console.log('   ' + truncatedDocs.replace(/\n/g, '\n   '));

    // Summary
    console.log('\n╔════════════════════════════════════════════════╗');
    console.log('║                   Summary                       ║');
    console.log('╚════════════════════════════════════════════════╝');
    console.log(`   🌐 Server: Context7 MCP`);
    console.log(`   📦 Tools: ${tools.length} available`);
    console.log(`   ✅ All operations successful`);

  } catch (error) {
    console.error('\n❌ Error:', error);
    throw error;
  } finally {
    await client.disconnect();
    console.log('\n🔌 Disconnected from server');
  }
}

/**
 * Extract the first library ID from the resolve result
 */
function extractLibraryId(text: string): string {
  // Look for the library ID pattern
  const match = text.match(/\/[\w\/.-]+/);
  return match ? match[0] : '/facebook/react';
}

// Run the demo
context7Demo().catch(console.error);
