import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema, } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { PqlCompiler } from "./pql.js";
const compiler = new PqlCompiler();
const server = new Server({
    name: "runreveal-pql-server",
    version: "0.1.0",
}, {
    capabilities: {
        tools: {},
    },
});
const CompilePqlSchema = z.object({
    query: z.string().describe("The PQL (Pipeline Query Language) query to compile to SQL"),
});
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: "compile_pql",
                description: "Compiles a PQL (Pipelined Query Language) query to SQL",
                inputSchema: {
                    type: "object",
                    properties: {
                        query: {
                            type: "string",
                            description: "The PQL query to compile. Example: StormEvents | where DamageProperty > 5000 | limit 10",
                        },
                    },
                    required: ["query"],
                },
            },
        ],
    };
});
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name !== "compile_pql") {
        throw new Error(`Unknown tool: ${request.params.name}`);
    }
    const { query } = CompilePqlSchema.parse(request.params.arguments);
    try {
        const sql = await compiler.compile(query);
        return {
            content: [{ type: "text", text: sql }],
        };
    }
    catch (error) {
        return {
            content: [{ type: "text", text: error.message }],
            isError: true,
        };
    }
});
async function run() {
    // Pre-initialize WASM plugin to avoid lazy-load issues during first call
    try {
        await compiler.init();
        console.error("PQL WASM compiler initialized");
    }
    catch (e) {
        console.error("PQL WASM compiler initialization failed:", e);
    }
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("RunReveal PQL MCP Server running on stdio");
}
run().catch((error) => {
    console.error("Fatal error in main():", error);
    process.exit(1);
});
