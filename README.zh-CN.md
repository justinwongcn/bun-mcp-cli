# Bun 的 MCP 客户端

一个功能强大的 Model Context Protocol (MCP) 客户端实现，支持多种传输模式，包含 CLI 工具和二进制分发。

## 🚀 功能特性

### 核心库
- **多传输支持**: Stdio、SSE 和 Streamable HTTP
- **类型安全**: 完整的 TypeScript 支持和 Zod 验证
- **工厂模式**: 轻松创建不同传输类型的客户端
- **工具管理**: 自动工具发现和验证

### CLI 工具
- **二进制可执行文件**: 无运行时依赖的独立 CLI
- **服务器管理**: 添加、列出和移除 MCP 服务器
- **工具发现**: 列出服务器上可用的工具
- **工具执行**: 调用工具并格式化输出
- **临时调用**: 使用 `exec` 命令无需预先配置即可调用工具
- **配置持久化**: 服务器保存在 `~/.mcp-cli/config.json`

## 📦 安装

### 快速开始

```bash
# 克隆仓库
git clone https://github.com/justinwongcn/bun-mcp-cli
cd bun-mcp-cli

# 安装依赖
bun install

# 构建 CLI 二进制文件
bun run build:cli

# 将生成以下文件:
# - mcp-cli.exe (Windows)
# - mcp-cli (Linux/Mac)
```

### 可选：添加到 PATH

**Windows:**
```powershell
# 复制到 System32 以全局访问
cp mcp-cli.exe C:\Windows\System32\
```

**Linux/Mac:**
```bash
# 复制到 /usr/local/bin
sudo cp mcp-cli /usr/local/bin/
chmod +x /usr/local/bin/mcp-cli
```

## 🛠️ CLI 使用方法

### 快速调用（推荐）⭐

使用 `exec` 命令，无需预先配置，直接调用工具：

```bash
# Stdio 传输
mcp-cli exec stdio get_current_time --command uvx --args mcp-server-time --timezone Asia/Shanghai

# HTTP 传输
mcp-cli exec http resolve-library-id --url https://mcp.context7.com/mcp --query Express --libraryName express

# SSE 传输
mcp-cli exec sse search_typescript_sdk_docs --url https://gitmcp.io/modelcontextprotocol/typescript-sdk --query "Client class"
```

### 帮助

```bash
# 显示帮助信息
mcp-cli help
```

### 添加服务器

```bash
# Stdio 传输（本地进程）
mcp-cli add time stdio --command uvx --args mcp-server-time

# SSE 传输（服务器发送事件）
mcp-cli add gitmcp sse --url https://gitmcp.io/modelcontextprotocol/typescript-sdk

# Streamable HTTP 传输
mcp-cli add context7 streamable-http --url https://mcp.context7.com/mcp

# 带头部认证
mcp-cli add myserver streamable-http \
  --url https://example.com/mcp \
  --header "Authorization=Bearer token123"

# 带环境变量
mcp-cli add myserver stdio \
  --command python \
  --args "server.py,--port,8080" \
  --env "PYTHONPATH=/app/modules,DEBUG=1"
```

### 列出服务器

```bash
# 列出所有已配置的服务器
mcp-cli list

# 输出示例:
# 📦 time (stdio)
#    Command: uvx mcp-server-time
#
# 📦 context7 (streamable-http)
#    URL: https://mcp.context7.com/mcp
#
# 📦 gitmcp (sse)
#    URL: https://gitmcp.io/modelcontextprotocol/typescript-sdk
```

### 列出工具

```bash
# 列出服务器上的工具
mcp-cli tools time
mcp-cli tools context7
mcp-cli tools gitmcp
```

### 调用工具

```bash
# 简单参数调用
mcp-cli call time get_current_time --timezone Asia/Shanghai

# 多参数调用
mcp-cli call time convert_time \
  --source_timezone Asia/Tokyo \
  --time "14:30" \
  --target_timezone America/Los_Angeles

# JSON 参数调用
mcp-cli call context7 resolve-library-id \
  --query Express \
  --libraryName express

# 调用 GitMCP
mcp-cli call gitmcp search_typescript_sdk_docs \
  --query "Client class usage"
```

### 移除服务器

```bash
# 移除服务器
mcp-cli remove time
mcp-cli rm context7
```

### 临时调用（无需配置）

如果你不想预先配置服务器，可以直接使用 `exec` 命令临时调用工具：

```bash
# 临时调用 time 服务器（Stdio 传输）
mcp-cli exec stdio get_current_time --command uvx --args mcp-server-time --timezone Asia/Shanghai

# 临时调用 Context7（HTTP 传输）
mcp-cli exec http resolve-library-id --url https://mcp.context7.com/mcp --query Express --libraryName express

# 临时调用 GitMCP（SSE 传输）
mcp-cli exec sse search_typescript_sdk_docs --url https://gitmcp.io/modelcontextprotocol/typescript-sdk --query "Client class"
```

**传输类型**:
- `stdio` - 本地进程通信
- `sse` - Server-Sent Events
- `http` - Streamable HTTP

**Stdio 选项**:
- `--command <命令>` - 要执行的命令
- `--args <参数>` - 逗号分隔的参数列表
- `--env <环境变量>` - 逗号分隔的 KEY=value 对

**SSE/HTTP 选项**:
- `--url <URL>` - 服务器 URL
- `--header <头部>` - 认证头部 (KEY=value)

**工具参数**: 直接使用 `--<参数名> <值>` 格式

⚠️ **注意**: `exec` 命令当前支持无参数的工具调用。部分工具的参数传递仍在优化中。对于需要传参的工具，建议使用 `add + call` 流程。

### 完整工作流程示例

```bash
# 1. 添加时间服务器
mcp-cli add time stdio --command uvx --args mcp-server-time

# 2. 添加 Context7（文档查询）
mcp-cli add context7 streamable-http --url https://mcp.context7.com/mcp

# 3. 添加 GitMCP（SDK 文档）
mcp-cli add gitmcp sse --url https://gitmcp.io/modelcontextprotocol/typescript-sdk

# 4. 列出所有服务器
mcp-cli list

# 5. 检查可用的工具
mcp-cli tools time
mcp-cli tools context7
mcp-cli tools gitmcp

# 6. 使用工具
mcp-cli call time get_current_time --timezone Asia/Shanghai
mcp-cli call context7 resolve-library-id --query React --libraryName react
mcp-cli call gitmcp search_typescript_sdk_code --query StdioClientTransport

# 7. 用完后移除服务器
mcp-cli remove time
```

## 💻 库使用方法

### 快速开始

```typescript
import { MCPClientFactory, ToolManager } from './src/index.js';

async function main() {
  // 根据传输类型创建客户端
  const client = MCPClientFactory.createStdioClient(
    'my-app',
    '1.0.0',
    {
      command: 'node',
      args: ['./mcp-server.js'],
    }
  );

  // 连接到服务器
  await client.connect();

  // 列出可用的工具
  const tools = await client.listTools();
  console.log('可用工具:', tools);

  // 调用工具
  const result = await client.callTool('my-tool', { param: 'value' });
  console.log('工具结果:', result);

  // 使用完毕后断开连接
  await client.disconnect();
}

main().catch(console.error);
```

### 传输示例

#### Stdio 传输（本地服务器）

```typescript
import { MCPClientFactory } from './src/index.js';

const stdioClient = MCPClientFactory.createStdioClient(
  'my-app',
  '1.0.0',
  {
    command: 'python',
    args: ['./server.py'],
    env: {
      PYTHONPATH: '/path/to/python/modules',
    },
  }
);

await stdioClient.connect();
```

#### SSE 传输（服务器发送事件）

```typescript
import { MCPClientFactory } from './src/index.js';

const sseClient = MCPClientFactory.createSSEClient(
  'my-app',
  '1.0.0',
  {
    url: 'http://localhost:3000/sse',
    headers: {
      'Authorization': 'Bearer your-auth-token',
      'X-Custom-Header': 'custom-value',
    },
  }
);

await sseClient.connect();
```

#### Streamable HTTP 传输

```typescript
import { MCPClientFactory } from './src/index.js';

const httpClient = MCPClientFactory.createStreamableHTTPClient(
  'my-app',
  '1.0.0',
  {
    url: 'http://localhost:3000/mcp',
    headers: {
      'Authorization': 'Bearer your-auth-token',
    },
    reconnectionOptions: {
      maxRetries: 5,
      retryDelay: 2000,
    },
  }
);

await httpClient.connect();
```

### 工具管理器

```typescript
import { ToolManager } from './src/tools/tool-manager.js';

const toolManager = new ToolManager();

// 从连接的客户端加载工具
// toolManager.addTools(await client.listTools());

// 获取所有工具
const tools = toolManager.getAllTools();
console.log('工具:', tools.map(t => t.name));

// 调用前验证参数
try {
  const validatedArgs = toolManager.validateArgs('tool-name', userArgs);
  const result = await client.callTool('tool-name', validatedArgs);
} catch (error) {
  console.error('参数无效:', error);
}
```

## 📋 支持的 MCP 服务器

### Stdio 传输

| 服务器 | 安装命令 |
|--------|----------|
| **time** | `mcp-cli add time stdio --command uvx --args mcp-server-time` |
| **filesystem** | `mcp-cli add filesystem stdio --command npx --args mcp-server-filesystem` |
| **github** | `mcp-cli add github stdio --command npx --args mcp-server-github` |
| **postgres** | `mcp-cli add postgres stdio --command npx --args mcp-server-postgres` |

### SSE 传输

| 服务器 | 安装命令 |
|--------|----------|
| **GitMCP (TypeScript SDK)** | `mcp-cli add gitmcp sse --url https://gitmcp.io/modelcontextprotocol/typescript-sdk` |
| **GitMCP (Python SDK)** | `mcp-cli add gitmcp-python sse --url https://gitmcp.io/modelcontextprotocol/python-sdk` |

### Streamable HTTP 传输

| 服务器 | 安装命令 |
|--------|----------|
| **Context7** | `mcp-cli add context7 streamable-http --url https://mcp.context7.com/mcp` |
| **自定义服务器** | `mcp-cli add myserver streamable-http --url https://example.com/mcp` |

## 📁 项目结构

```
mcp-client-bun/
├── mcp-cli.exe              # CLI 二进制可执行文件
├── CLI_README.md            # CLI 文档（英文）
├── README.zh-CN.md          # 本文档
├── README.md                # 英文版文档
├── package.json             # 依赖和脚本
├── tsconfig.json            # TypeScript 配置
├── src/
│   ├── index.ts             # 库入口点
│   ├── cli/
│   │   ├── index.ts         # CLI 入口点
│   │   ├── commands.ts      # 命令处理器
│   │   └── config.ts        # 配置管理
│   ├── clients/
│   │   ├── index.ts         # 客户端导出
│   │   ├── base-client.ts   # 抽象基类
│   │   ├── stdio-client.ts  # Stdio 传输
│   │   ├── sse-client.ts    # SSE 传输
│   │   └── streamable-http-client.ts  # HTTP 传输
│   └── tools/
│       └── tool-manager.ts  # 工具发现和验证
├── examples/
│   ├── context7-demo.ts     # Context7 使用示例
│   ├── gitmcp-sse-demo.ts   # GitMCP SSE 示例
│   ├── time-stdio-demo.ts   # Time 服务器示例
│   └── comprehensive-example.ts  # 完整示例
└── dist/                    # 编译输出
```

## 🔧 API 参考

### 客户端类

| 类 | 传输 | 描述 |
|----|------|------|
| `StdioMCPClient` | Stdio | 本地进程通信 |
| `SSEMCPClient` | SSE | 服务器发送事件 |
| `StreamableHTTPMCPClient` | HTTP | 完整双工 HTTP |

### BaseMCPClient 方法

- `connect()` - 连接到服务器（在子类中实现）
- `disconnect()` - 断开服务器连接
- `isConnected()` - 检查连接状态
- `listTools()` - 获取可用工具
- `callTool(name, args)` - 调用工具
- `getClient()` - 访问底层 MCP 客户端

### ToolManager 方法

- `addTool(tool)` - 添加单个工具
- `addTools(tools)` - 批量添加工具
- `getTool(name)` - 按名称获取工具
- `getAllTools()` - 获取所有工具
- `hasTool(name)` - 检查工具是否存在
- `validateArgs(name, args)` - 验证参数
- `getToolNames()` - 获取所有工具名称

### 工厂方法

```typescript
// Stdio 客户端
MCPClientFactory.createStdioClient(name, version, config)

// SSE 客户端
MCPClientFactory.createSSEClient(name, version, config)

// Streamable HTTP 客户端
MCPClientFactory.createStreamableHTTPClient(name, version, config)
```

## 📝 配置

### CLI 配置文件

位置: `~/.mcp-cli/config.json`

```json
{
  "version": "1.0.0",
  "servers": {
    "time": {
      "name": "time",
      "transport": "stdio",
      "command": "uvx",
      "args": ["mcp-server-time"]
    },
    "context7": {
      "name": "context7",
      "transport": "streamable-http",
      "url": "https://mcp.context7.com/mcp"
    },
    "gitmcp": {
      "name": "gitmcp",
      "transport": "sse",
      "url": "https://gitmcp.io/modelcontextprotocol/typescript-sdk"
    }
  }
}
```

## 🧪 测试

```bash
# 运行 CLI 帮助
mcp-cli help

# 测试 time 服务器
mcp-cli add time stdio --command uvx --args mcp-server-time
mcp-cli call time get_current_time --timezone Asia/Shanghai

# 测试 Context7
mcp-cli add context7 streamable-http --url https://mcp.context7.com/mcp
mcp-cli tools context7

# 测试 GitMCP
mcp-cli add gitmcp sse --url https://gitmcp.io/modelcontextprotocol/typescript-sdk
mcp-cli call gitmcp search_typescript_sdk_code --query Client
```

## 🐳 Docker

### 构建镜像

```dockerfile
FROM oven/bun:1-alpine AS builder

WORKDIR /app
COPY package.json ./
RUN bun install

COPY src/ ./src/
RUN bun run build:cli

FROM alpine:latest
COPY --from=builder /app/mcp-cli /usr/local/bin/
ENTRYPOINT ["mcp-cli"]
```

### 运行

```bash
# 构建
docker build -t mcp-cli .

# 运行
docker run --rm mcp-cli help

# 带配置卷运行
docker run --rm -v ~/.mcp-cli:/root/.mcp-cli mcp-cli list
```

## 🏗️ 构建

```bash
# 构建 TypeScript
bun run build

# 构建 CLI 二进制文件
bun run build:cli

# 监听模式构建和运行
bun run dev

# 运行示例
bun run examples/time-stdio-demo.ts
bun run examples/context7-demo.ts
bun run examples/gitmcp-sse-demo.ts
```

## 🤝 贡献

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m '添加很棒的功能'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 打开 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解更多详情。

## 🙏 致谢

- [Model Context Protocol](https://modelcontextprotocol.io)
- [Bun](https://bun.sh)
- [TypeScript](https://www.typescriptlang.org)
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk)

## 📞 支持

- 📧 问题: [GitHub Issues](https://github.com/justinwongcn/bun-mcp-cli/issues)
- 💬 讨论: [GitHub Discussions](https://github.com/justinwongcn/bun-mcp-cli/discussions)

---

**使用 ❤️ 和 Bun 与 TypeScript 构建 - 作者：John Wong**
