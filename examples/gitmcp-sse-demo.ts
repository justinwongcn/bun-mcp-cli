/**
 * GitMCP TypeScript SDK via SSE - Complete Demo
 * 
 * This demo demonstrates:
 * 1. Connecting to GitMCP using SSE transport
 * 2. Discovering available tools
 * 3. Calling tools to fetch docs and search code
 * 4. Processing and displaying results
 */

import { MCPClientFactory } from '../src/index.js';

async function gitmcpSSEDemo() {
  console.log('╔════════════════════════════════════════════════╗');
  console.log('║     GitMCP TypeScript SDK via SSE Demo         ║');
  console.log('╚════════════════════════════════════════════════╝\n');

  // Create SSE client for GitMCP
  const client = MCPClientFactory.createSSEClient(
    'gitmcp-demo',
    '1.0.0',
    {
      url: 'https://gitmcp.io/modelcontextprotocol/typescript-sdk',
      headers: {
        'User-Agent': 'MCP-GitMCP-Demo/1.0.0',
      },
    }
  );

  try {
    // Connect
    console.log('🌐 Connecting to GitMCP via SSE...');
    await client.connect();
    console.log('✅ Connected successfully!\n');

    // List tools
    console.log('📋 Available Tools:');
    const result = await client.listTools();
    const tools = result?.tools || [];
    tools.forEach((tool: any, index: number) => {
      console.log(`   ${index + 1}. ${tool.name}`);
      const desc = tool.description?.substring(0, 60) || 'No description';
      console.log(`      └─ ${desc}...`);
    });
    console.log('');

    // Demo 1: Fetch docs
    console.log('📖 Demo 1: Fetch TypeScript SDK documentation');
    console.log('   Calling: fetch_typescript_sdk_docs\n');
    
    const fetchResult = await client.callTool('fetch_typescript_sdk_docs', {});
    const fetchContent = fetchResult.content[0]?.text || '';
    const preview = fetchContent.substring(0, 200) + '...\n[content available]';
    console.log('   Result preview:');
    console.log('   ' + preview.replace(/\n/g, '\n   '));
    console.log('');

    // Demo 2: Search docs
    console.log('🔍 Demo 2: Search documentation');
    console.log('   Query: "StreamableHTTPClientTransport"\n');
    
    const searchDocResult = await client.callTool('search_typescript_sdk_docs', {
      query: 'StreamableHTTPClientTransport',
    });
    
    const searchDocContent = searchDocResult.content[0]?.text || '';
    const searchDocPreview = searchDocContent.substring(0, 200) + '...';
    console.log('   Result:');
    console.log('   ' + searchDocPreview.replace(/\n/g, '\n   '));
    console.log('');

    // Demo 3: Search code
    console.log('💻 Demo 3: Search code');
    console.log('   Query: "Client class"\n');
    
    const searchCodeResult = await client.callTool('search_typescript_sdk_code', {
      query: 'Client class',
      page: 1,
    });
    
    const searchCodeContent = searchCodeResult.content[0]?.text || '';
    const searchCodePreview = searchCodeContent.substring(0, 200) + '...';
    console.log('   Result:');
    console.log('   ' + searchCodePreview.replace(/\n/g, '\n   '));
    console.log('');

    // Summary
    console.log('╔════════════════════════════════════════════════╗');
    console.log('║                   Summary                       ║');
    console.log('╚════════════════════════════════════════════════╝');
    console.log(`   🌐 Server: GitMCP TypeScript SDK`);
    console.log(`   🔧 Transport: Server-Sent Events (SSE)`);
    console.log(`   📦 Tools: ${tools.length} available`);
    console.log(`   ✅ Demos: 3/3 completed successfully`);

  } catch (error) {
    console.error('\n❌ Demo failed:', error);
    throw error;
  } finally {
    await client.disconnect();
    console.log('\n🔌 Disconnected from server');
  }
}

// Run the demo
gitmcpSSEDemo().catch(console.error);
