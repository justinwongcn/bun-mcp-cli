#!/usr/bin/env node

import { CLICommands } from './commands.js';
import { StdioMCPClient, SSEMCPClient, StreamableHTTPMCPClient } from '../clients/index.js';

/**
 * Options interface for add command
 */
interface AddOptions {
  command?: string;
  args?: string[];
  env?: Record<string, string>;
  url?: string;
  headers?: Record<string, string>;
}

/**
 * Options interface for exec command
 */
interface ExecOptions {
  command?: string;
  args?: string[];
  env?: Record<string, string>;
  url?: string;
  headers?: Record<string, string>;
}

/**
 * Result interface for tool call operation
 */
interface CallToolResult {
  content?: Array<{
    type: string;
    text?: string;
  }>;
  isError?: boolean;
}

const args = process.argv.slice(2);
const command = args[0];

if (!command) { printHelp(); process.exit(0); }
const commands = new CLICommands();

type CommandHandler = (args: string[]) => void | Promise<void>;

const cmdMap: Record<string, CommandHandler> = {
  'add': handleAdd,
  'remove': handleRemove,
  'rm': handleRemove,
  'list': () => commands.listServers(),
  'ls': () => commands.listServers(),
  'tools': handleTools,
  'call': handleCall,
  'exec': handleExec,
  'run': handleExec,
  'help': printHelp,
  '--help': printHelp,
  '-h': printHelp
};

if (cmdMap[command]) { cmdMap[command](args.slice(1)); }
else { console.log('Unknown command:', command); printHelp(); process.exit(1); }

async function handleAdd(args: string[]) {
  if (args.length < 2) { console.log('Usage: mcp-cli add <name> <transport> [options]'); process.exit(1); }
  const [name, transport] = args;
  if (!['stdio', 'sse', 'streamable-http'].includes(transport)) { console.log('Invalid transport'); process.exit(1); }
  const options: AddOptions = {};
  for (let i = 2; i < args.length; i += 2) {
    const [key, value] = [args[i]?.replace(/^--/, ''), args[i+1]];
    if (!key || !value) continue;
    if (key === 'command') options.command = value;
    else if (key === 'args') options.args = value.split(',');
    else if (key === 'env') options.env = Object.fromEntries(value.split(',').map((p: string) => p.split('=')));
    else if (key === 'url') options.url = value;
    else if (key === 'header') { options.headers = options.headers || {}; const [k, v] = value.split('='); if (k && v) options.headers[k] = v; }
  }
  await commands.addServer(name, transport as 'stdio' | 'sse' | 'streamable-http', options);
}

function handleRemove(args: string[]) {
  if (args.length < 1) { console.log('Usage: mcp-cli remove <name>'); process.exit(1); }
  commands.removeServer(args[0]);
}

async function handleTools(args: string[]) {
  if (args.length < 1) { console.log('Usage: mcp-cli tools <server-name>'); process.exit(1); }
  await commands.listTools(args[0]);
}

async function handleCall(args: string[]) {
  if (args.length < 2) { console.log('Usage: mcp-cli call <server-name> <tool-name> [args]'); process.exit(1); }
  const [serverName, toolName] = args;
  const toolArgs: Record<string, unknown> = {};
  for (let i = 2; i < args.length; i += 2) {
    const [key, value] = [args[i]?.replace(/^--/, ''), args[i+1]];
    if (key && value) { try { toolArgs[key] = JSON.parse(value); } catch { toolArgs[key] = value; } }
  }
  await commands.callTool(serverName, toolName, toolArgs);
}

async function handleExec(args: string[]) {
  if (args.length < 3) { console.log('Usage: mcp-cli exec <transport> <tool-name> [options] [args]'); process.exit(1); }
  const [transport, toolName] = args;
  if (!['stdio', 'sse', 'http'].includes(transport)) { console.log('Invalid transport'); process.exit(1); }
  
  const stdioOpts: ExecOptions = {};
  const httpOpts: ExecOptions = {};
  const toolArgs: Record<string, unknown> = {};
  const transportOpts = ['command', 'args', 'env', 'url', 'header'];
  
  for (let i = 2; i < args.length; i++) {
    const arg = args[i];
    if (!arg.startsWith('--')) { console.log('Invalid argument:', arg); process.exit(1); }
    const [key, value] = [arg.replace(/^--/, ''), args[i+1]];
    if (!value || value.startsWith('--')) { console.log('Missing value for:', key); process.exit(1); }
    i++;
    
    if (transportOpts.includes(key)) {
      if (transport === 'stdio') {
        if (key === 'command') stdioOpts.command = value;
        else if (key === 'args') stdioOpts.args = value.split(',');
        else if (key === 'env') stdioOpts.env = Object.fromEntries(value.split(',').map((p: string) => p.split('=')));
      } else {
        if (key === 'url') httpOpts.url = value;
        else if (key === 'header') { httpOpts.headers = httpOpts.headers || {}; const [k, v] = value.split('='); if (k && v) httpOpts.headers[k] = v; }
      }
    } else {
      try { toolArgs[key] = JSON.parse(value); }
      catch { toolArgs[key] = value; }
    }
  }

  if (transport === 'stdio' && !stdioOpts.command) { console.log('stdio requires --command'); process.exit(1); }
  if (transport !== 'stdio' && !httpOpts.url) { console.log(transport + ' requires --url'); process.exit(1); }

  let client;
  const actualTransport = transport === 'http' ? 'streamable-http' : transport;
  try {
    if (actualTransport === 'stdio') {
      if (!stdioOpts.command) { console.log('stdio requires --command'); process.exit(1); }
      client = new StdioMCPClient('mcp-cli', '1.0.0', { command: stdioOpts.command, args: stdioOpts.args, env: stdioOpts.env });
    } else if (actualTransport === 'sse') {
      if (!httpOpts.url) { console.log('sse requires --url'); process.exit(1); }
      client = new SSEMCPClient('mcp-cli', '1.0.0', { url: httpOpts.url, headers: httpOpts.headers });
    } else {
      if (!httpOpts.url) { console.log('streamable-http requires --url'); process.exit(1); }
      client = new StreamableHTTPMCPClient('mcp-cli', '1.0.0', { url: httpOpts.url, headers: httpOpts.headers });
    }
    
    console.log(actualTransport === 'stdio' ? 'Starting MCP server: ' + stdioOpts.command + ' ' + (stdioOpts.args?.join(' ') || '') : 'Connecting to server: ' + httpOpts.url);
    await client.connect();
    console.log('Connected');
    console.log('Calling tool:', toolName);
    if (Object.keys(toolArgs).length > 0) console.log('Args:', JSON.stringify(toolArgs));
    console.log('');
    
    const result = await client.callTool(toolName, toolArgs) as CallToolResult;
    const content = result.content;
    const text = content?.[0]?.text;
    if (text) { try { console.log(JSON.stringify(JSON.parse(text), null, 2)); } catch { console.log(text); } }
    else { console.log(JSON.stringify(result, null, 2)); }
  } catch (error) { console.error('Error:', error); process.exit(1); }
  finally { if (client) { await client.disconnect(); console.log('Disconnected'); } }
}

function printHelp() {
  console.log(`MCP CLI - Model Context Protocol Command Line Tool

Usage: mcp-cli <command> [options]

Commands:
  exec <transport> <tool-name> [options] [args]
    Execute tool without configuration (RECOMMENDED!)
    
  add <name> <transport> [options]    Add server config
  remove <name>                        Remove server  
  list                                 List servers
  tools <server-name>                  List tools
  call <server-name> <tool-name> [args]  Call tool

Examples:
  mcp-cli exec stdio get_current_time --command uvx --args mcp-server-time --timezone Asia/Shanghai
  mcp-cli exec http resolve-library-id --url https://mcp.context7.com/mcp --query Express --libraryName express
  mcp-cli exec sse search_typescript_sdk_docs --url https://gitmcp.io/modelcontextprotocol/typescript-sdk --query "Client class"

No configuration needed for exec command!
`);
}
