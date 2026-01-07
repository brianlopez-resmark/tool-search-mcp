/**
 * MCP Tool Scanner
 *
 * Scans MCP server configurations and extracts tool definitions.
 */
import type { ToolEntry } from '../types/manifest.js';
/**
 * Scan for MCP tool definitions from plugin configs
 */
export declare function scanMCPTools(): Promise<ToolEntry[]>;
/**
 * Index tools from a known MCP server with tool definitions
 *
 * This is used when we have actual tool definitions (e.g., from calling listTools)
 */
export declare function indexMCPServerTools(serverName: string, toolDefs: Array<{
    name: string;
    description: string;
    inputSchema?: unknown;
}>): ToolEntry[];
/**
 * Hardcoded tool definitions for known MCP servers
 *
 * Since we can't easily query running servers, we maintain a list of
 * well-known tools from common MCP servers.
 */
export declare function getKnownMCPTools(): ToolEntry[];
//# sourceMappingURL=mcp-scanner.d.ts.map