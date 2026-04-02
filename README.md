# PQL MCP Server

[![MCP](https://img.shields.io/badge/MCP-1.29.0-blue)](https://modelcontextprotocol.io)
[![WASM](https://img.shields.io/badge/WASM-Extism-orange)](https://extism.org)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

An industrial-grade [Model Context Protocol (MCP)](https://modelcontextprotocol.io) server that provides high-performance **Pipelined Query Language (PQL)** to **SQL** compilation using **WASM** and **Extism**.

## 🚀 Features

- **High Performance**: Powered by a Go-based PQL compiler compiled to WASM.
- **Zero Dependencies (Runtime)**: Self-contained WASM execution via Extism.
- **Semantic Validation**: Provides error messages for syntax and semantic PQL issues.
- **MCP Native**: Fully compliant with the latest MCP SDK for seamless integration with AI agents (Claude, etc.).

## 🛠️ Tools

### `compile_pql`

Compiles a PQL query (similar to Kusto/KQL) into standard SQL.

**Arguments:**
- `query` (string, required): The PQL query to compile.

**Example:**
```pql
StormEvents 
| where DamageProperty > 5000 
| sort by DamageProperty desc 
| limit 10
```

## 📦 Installation

```bash
git clone https://github.com/Angelebeats/pql-mcp-server.git
cd pql-mcp-server
npm install
npm run build
```

## ⚙️ Configuration

Add the server to your MCP client (e.g., Claude Desktop) config:

```json
{
  "mcpServers": {
    "pql-server": {
      "command": "node",
      "args": ["/path/to/pql-mcp-server/build/index.js"],
      "env": {}
    }
  }
}
```

## 🏗️ Architecture

The server consists of two parts:
1. **Core Compiler**: Written in Go, utilizing `extism-go` for WASM plugin support.
2. **MCP Wrapper**: A TypeScript/Node.js application using the `@modelcontextprotocol/sdk` to expose the compiler via stdio.

## 📄 License

MIT © [Angelebeats](https://github.com/Angelebeats)
