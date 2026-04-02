import { createPlugin } from "@extism/extism";
import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
const __dirname = dirname(fileURLToPath(import.meta.url));
export class PqlCompiler {
    wasmBuffer;
    plugin = null;
    constructor() {
        // Load WASM from extism-pql
        const wasmPath = resolve(__dirname, "../../extism-pql/main.wasm");
        this.wasmBuffer = readFileSync(wasmPath);
    }
    /**
     * Initialize the compiler.
     * Handles Node v20 WASI peculiarities by ensuring we use the right version and configuration.
     */
    async init() {
        if (this.plugin)
            return;
        try {
            // In Node 20, the WASI implementation is stable but experimental warning is still emitted.
            // Extism handles the WASI setup internally, but we can pass explicit options if needed.
            this.plugin = await createPlugin({
                wasm: [{ data: this.wasmBuffer }]
            }, {
                useWasi: true,
            });
        }
        catch (error) {
            console.error("Failed to initialize PQL WASM plugin:", error);
            throw error;
        }
    }
    async compile(query) {
        if (!this.plugin) {
            await this.init();
        }
        try {
            // Reset plugin state before each call if needed, 
            // but for simple stateless compilers we might not have to.
            const output = await this.plugin.call("compile", query);
            if (!output) {
                throw new Error("Compilation failed: empty output");
            }
            return output.text();
        }
        catch (error) {
            // If it's a plugin error, it might be a syntax error in PQL
            if (error.message.includes("Plugin-originated error")) {
                throw new Error(`PQL Syntax Error: ${error.message.replace("Plugin-originated error: ", "")}`);
            }
            throw error;
        }
    }
    async close() {
        if (this.plugin) {
            await this.plugin.close();
            this.plugin = null;
        }
    }
}
