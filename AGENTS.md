# AGENTS.md - MCP Client for Bun 项目规范

**项目**: mcp-client-bun  
**用途**: 为 AI 编程代理提供开发规范和指南

---

## 📦 构建、测试和 lint 命令

### 核心命令

```bash
# 构建 TypeScript 到 dist/ 目录
bun run build

# 监听模式开发（自动重载）
bun run dev

# 构建 CLI 二进制可执行文件
bun run build:cli

# 运行示例
bun run examples/context7-demo.ts        # Context7 MCP 连接演示
bun run examples/gitmcp-sse-demo.ts      # GitMCP SSE 演示
bun run examples/time-stdio-demo.ts      # Time 服务器演示
bun run examples/comprehensive-example.ts # 完整功能演示

# CLI 工具直接运行
bun run src/cli/index.ts help            # 查看 CLI 帮助
./mcp-cli.exe help                       # 二进制 CLI 帮助（Windows）
```

### 测试命令

```bash
# 运行所有测试
bun test

# 运行单个测试文件
bun test <测试文件路径>

# TypeScript 类型检查
bun run build  # 同时编译和类型检查
```

---

## 🎨 代码风格指南

### 导入规范 (Imports)

```typescript
// ✅ 正确: 使用命名的导出
import { StdioMCPClient, SSEMCPClient } from './clients/index.js';
import { ToolManager } from './tools/tool-manager.js';

// ✅ 正确: 类型导入使用 type（如果支持）
import type { StdioConfig, SSEConfig } from './clients/stdio-client.js';

// ❌ 错误: 禁止默认导出
import MCPClient from './clients/index.js';
```

### 格式化规则

```typescript
// ✅ 正确: 类名使用 PascalCase
export class MCPClientFactory { }
export abstract class BaseMCPClient { }

// ✅ 正确: 常量使用 UPPER_SNAKE_CASE
const DEFAULT_TIMEOUT = 5000;
const MAX_RETRY_ATTEMPTS = 3;

// ✅ 正确: 变量和函数使用 camelCase
const client = new StdioMCPClient();
function createClient(): void { }

// ✅ 正确: 私有属性使用 private 前缀
private client: Client;
private connected: boolean = false;

// ✅ 正确: 接口名使用 PascalCase，属性使用 camelCase
interface StdioConfig {
  command: string;
  args?: string[];
  env?: Record<string, string>;
}
```

### 类型规范

```typescript
// ✅ 正确: 显式类型注解
const client: StdioMCPClient = new StdioMCPClient(name, version, config);
async connect(): Promise<void> {
  // 返回 Promise<void 的异步方法
}

// ✅ 正确: 使用类型别名
type MCPClient = StdioMCPClient | SSEMCPClient | StreamableHTTPMCPClient;

// ❌ 错误: 禁止使用 any
const result: any = toolManager.validateArgs(name, args);  // ❌ 错误
const result: Record<string, unknown> = toolManager.validateArgs(name, args);  // ✅ 正确

// ❌ 错误: 禁止使用 @ts-ignore、@ts-expect-error、as any
```

### 错误处理

```typescript
// ✅ 正确: 完整的 try-catch 处理
async function connect(): Promise<void> {
  try {
    await this.client.connect(this.transport);
    this.connected = true;
  } catch (error) {
    console.error('连接失败:', error);
    throw new Error('Failed to connect to MCP server');
  }
}

// ✅ 正确: 错误信息要明确
throw new Error('Not connected to MCP server');
throw new Error(`No schema found for tool: ${name}`);

// ❌ 错误: 禁止空 catch 块
try {
  await operation();
} catch (e) { }  // ❌ 错误 - 吞掉了错误

// ❌ 错误: 禁止使用 console.error 吞掉错误后继续执行
try {
  await operation();
} catch (e) {
  console.error(e);  // ❌ 错误 - 只打印不处理
}
```

### 日志规范

```typescript
// ✅ 正确: 简洁、任务导向的日志
console.log('✓ Stdio client created');
console.log('✅ Connected to MCP server');
console.log('❌ Connection failed:', error);

// ✅ 正确: 使用 emoji 指示状态
console.log('🚀 Starting MCP server...');
console.log('📋 Available tools:', toolNames);
console.log('🔧 Calling tool:', toolName);

// ❌ 错误: 过多的日志输出
for (const tool of tools) {
  console.log('Processing tool:', tool.name);  // ❌ 过于冗余
  console.log('Tool description:', tool.description);  // ❌ 信息过载
}
```

### JSDoc 注释

```typescript
/**
 * 连接配置接口
 * @description 用于 stdio 传输的服务器配置
 */
export interface StdioConfig {
  /** 要执行的命令 */
  command: string;
  /** 传递给命令的参数 */
  args?: string[];
  /** 环境变量映射 */
  env?: Record<string, string>;
}

/**
 * 创建 Stdio MCP 客户端
 * @param name - 客户端名称
 * @param version - 客户端版本
 * @param config - Stdio 传输配置
 * @returns StdioMCPClient 实例
 */
static createStdioClient(
  name: string,
  version: string,
  config: StdioConfig
): StdioMCPClient {
  return new StdioMCPClient(name, version, config);
}
```

---

## 🚫 反模式 (禁止)

1. **禁止类型压制**: 不使用 `as any`、`@ts-ignore`、`@ts-expect-error`
2. **禁止空 catch**: 必须处理或重新抛出异常
3. **禁止 shotgun debugging**: 不要随机修改代码来"碰运气"
4. **禁止可视化代码**: 纯逻辑项目，不处理 UI/样式
5. **禁止硬编码敏感信息**: API keys、密码等使用环境变量

---

## 📁 项目结构

```
src/
├── index.ts              # 工厂函数和导出
├── cli/                  # CLI 工具
│   ├── index.ts          # CLI 入口点
│   ├── commands.ts       # 命令处理器
│   └── config.ts         # 配置管理
├── clients/              # 传输实现
│   ├── base-client.ts    # 抽象基类
│   ├── stdio-client.ts   # Stdio 传输
│   ├── sse-client.ts     # SSE 传输
│   ├── streamable-http-client.ts  # HTTP 传输
│   └── index.ts          # 导出汇总
└── tools/
    └── tool-manager.ts   # 工具发现和验证
```

---

## 🔧 传输模式选择

| 服务器类型 | 传输模式 | 使用场景 |
|-----------|---------|---------|
| 本地进程 | Stdio | `mcp-cli add time stdio --command uvx --args mcp-server-time` |
| 实时流 | SSE | `mcp-cli add gitmcp sse --url https://gitmcp.io/...` |
| 完整双工 | HTTP | `mcp-cli add context7 http --url https://mcp.context7.com/mcp` |

---

## 💡 快速参考

```bash
# 临时调用（无需配置）
./mcp-cli.exe exec stdio get_current_time --command uvx --args mcp-server-time --timezone Asia/Shanghai

# 预先配置后调用
./mcp-cli.exe add time stdio --command uvx --args mcp-server-time
./mcp-cli.exe call time get_current_time --timezone Asia/Shanghai

# 列出工具
./mcp-cli.exe tools <服务器名>
```

---

**遵循这些规范可以确保代码质量和一致性！**
