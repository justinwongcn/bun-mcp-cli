/**
 * Time MCP Server Demo - Complete Example
 * 
 * This demo demonstrates:
 * 1. Connecting to time MCP server via stdio
 * 2. Discovering available tools
 * 3. Getting current time in different timezones
 * 4. Converting time between timezones
 */

import { MCPClientFactory } from '../src/index.js';

async function timeStdioDemo() {
  console.log('╔════════════════════════════════════════════════╗');
  console.log('║        Time MCP Server (Stdio) Demo            ║');
  console.log('╚════════════════════════════════════════════════╝\n');

  // Create stdio client for time server
  const client = MCPClientFactory.createStdioClient(
    'time-demo',
    '1.0.0',
    {
      command: 'uvx',
      args: ['mcp-server-time'],
    }
  );

  try {
    // Connect
    console.log('🌐 Starting time MCP server via stdio...');
    console.log('   Command: uvx mcp-server-time\n');
    
    await client.connect();
    console.log('✅ Connected!\n');

    // List tools
    console.log('📋 Available Tools:');
    const result = await client.listTools();
    const tools = result?.tools || [];
    tools.forEach((tool: any, index: number) => {
      console.log(`   ${index + 1}. ${tool.name}`);
      console.log(`      └─ ${tool.description}`);
    });
    console.log('');

    // Demo 1: Get current time in Shanghai
    console.log('🕐 Demo 1: Get current time in Shanghai');
    console.log('   Calling: get_current_time(timezone="Asia/Shanghai")\n');
    
    const shanghaiTime = await client.callTool('get_current_time', {
      timezone: 'Asia/Shanghai',
    });
    
    const shanghaiData = JSON.parse(shanghaiTime.content[0]?.text || '{}');
    console.log('   ✅ Result:');
    console.log(`      Timezone: ${shanghaiData.timezone}`);
    console.log(`      DateTime: ${shanghaiData.datetime}`);
    console.log(`      Day: ${shanghaiData.day_of_week}`);
    console.log('');

    // Demo 2: Get current time in New York
    console.log('🕐 Demo 2: Get current time in New York');
    console.log('   Calling: get_current_time(timezone="America/New_York")\n');
    
    const nyTime = await client.callTool('get_current_time', {
      timezone: 'America/New_York',
    });
    
    const nyData = JSON.parse(nyTime.content[0]?.text || '{}');
    console.log('   ✅ Result:');
    console.log(`      Timezone: ${nyData.timezone}`);
    console.log(`      DateTime: ${nyData.datetime}`);
    console.log(`      Day: ${nyData.day_of_week}`);
    console.log('');

    // Demo 3: Time conversion
    console.log('🔄 Demo 3: Convert time from Tokyo to Los Angeles');
    console.log('   Calling: convert_time(...)');
    console.log('   Parameters: Tokyo 14:30 → Los Angeles\n');
    
    const convertResult = await client.callTool('convert_time', {
      source_timezone: 'Asia/Tokyo',
      time: '14:30',
      target_timezone: 'America/Los_Angeles',
    });
    
    const convertData = JSON.parse(convertResult.content[0]?.text || '{}');
    console.log('   ✅ Result:');
    console.log(`      Source: ${convertData.source.datetime} (${convertData.source.timezone})`);
    console.log(`      Target: ${convertData.target.datetime} (${convertData.target.timezone})`);
    console.log(`      Difference: ${convertData.time_difference}`);
    console.log('');

    // Demo 4: Another time conversion
    console.log('🔄 Demo 4: Convert time from London to Shanghai');
    console.log('   Calling: convert_time(...)');
    console.log('   Parameters: London 12:00 → Shanghai\n');
    
    const convert2Result = await client.callTool('convert_time', {
      source_timezone: 'Europe/London',
      time: '12:00',
      target_timezone: 'Asia/Shanghai',
    });
    
    const convert2Data = JSON.parse(convert2Result.content[0]?.text || '{}');
    console.log('   ✅ Result:');
    console.log(`      Source: ${convert2Data.source.datetime} (${convert2Data.source.timezone})`);
    console.log(`      Target: ${convert2Data.target.datetime} (${convert2Data.target.timezone})`);
    console.log(`      Difference: ${convert2Data.time_difference}`);
    console.log('');

    // Summary
    console.log('╔════════════════════════════════════════════════╗');
    console.log('║                   Summary                       ║');
    console.log('╚════════════════════════════════════════════════╝');
    console.log(`   🌐 Server: mcp-server-time`);
    console.log(`   🔧 Transport: Stdio (uvx)`);
    console.log(`   📦 Tools: ${tools.length} available`);
    console.log(`   ✅ Demos: 4/4 successful`);
    console.log(`   🕐 Operations: Timezone queries + conversions`);

  } catch (error) {
    console.error('\n❌ Demo failed:', error);
    throw error;
  } finally {
    await client.disconnect();
    console.log('\n🔌 Server stopped');
  }
}

// Run the demo
timeStdioDemo().catch(console.error);
