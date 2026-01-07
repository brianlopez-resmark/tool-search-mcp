#!/usr/bin/env node
/**
 * Tool Search MCP Server
 *
 * Provides intelligent tool discovery to reduce context token usage.
 * Implements Anthropic's Tool Search Pattern with BM25 ranking.
 *
 * @see https://www.anthropic.com/engineering/advanced-tool-use
 */
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, ErrorCode, McpError, } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { loadManifest, getManifestStats, isManifestLoaded } from './indexer/manifest.js';
import { searchTools, formatSearchResults } from './tools/search.js';
import { refreshIndex } from './tools/refresh.js';
// Parameter schemas
const SearchToolsSchema = z.object({
    query: z.string().describe('Natural language query to find relevant tools'),
    limit: z.number().optional().default(10).describe('Maximum number of results'),
    source: z
        .enum(['all', 'mcp', 'skill'])
        .optional()
        .default('all')
        .describe('Filter by tool source'),
    includeDefinitions: z
        .boolean()
        .optional()
        .default(true)
        .describe('Include full tool definitions in results'),
});
const RefreshIndexSchema = z.object({
    force: z.boolean().optional().default(false).describe('Force full reindex even if recent'),
    sources: z
        .array(z.enum(['mcp', 'skills']))
        .optional()
        .describe('Specific sources to reindex'),
});
const GetManifestStatsSchema = z.object({});
// Create server
const server = new Server({
    name: 'tool-search',
    version: '1.0.0',
}, {
    capabilities: {
        tools: {},
    },
});
// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: 'search_tools',
                description: `Search for relevant MCP tools and skills using natural language.

Returns matching tools with their definitions, enabling on-demand tool loading
instead of loading all tools upfront. Uses BM25 relevance ranking (same as Anthropic recommends).

Example queries:
- "file operations" -> filesystem tools
- "jira issue tracking" -> Jira MCP tools
- "brainstorming ideas" -> vs:brainstorm, think skills
- "pdf document" -> pdf skill
- "browser automation" -> playwright tools

Token savings: 85%+ reduction (150k -> ~15k tokens) by loading only relevant tools.`,
                inputSchema: {
                    type: 'object',
                    properties: {
                        query: { type: 'string', description: 'Natural language search query' },
                        limit: { type: 'number', description: 'Max results (default: 10)' },
                        source: {
                            type: 'string',
                            enum: ['all', 'mcp', 'skill'],
                            description: 'Filter by source type',
                        },
                        includeDefinitions: {
                            type: 'boolean',
                            description: 'Include full tool definitions (default: true)',
                        },
                    },
                    required: ['query'],
                },
            },
            {
                name: 'refresh_index',
                description: `Rebuild the tool search index by scanning MCP configs and skills directories.

Run this when:
- New MCP servers have been added
- New skills have been installed
- Tool definitions have changed

The index is cached and persists across sessions.`,
                inputSchema: {
                    type: 'object',
                    properties: {
                        force: { type: 'boolean', description: 'Force full reindex' },
                        sources: {
                            type: 'array',
                            items: { type: 'string', enum: ['mcp', 'skills'] },
                            description: 'Specific sources to reindex',
                        },
                    },
                },
            },
            {
                name: 'get_manifest_stats',
                description: 'Get statistics about the indexed tools manifest (total tools, token counts, last indexed time).',
                inputSchema: {
                    type: 'object',
                    properties: {},
                },
            },
        ],
    };
});
// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    // Ensure manifest is loaded on first tool call
    if (!isManifestLoaded()) {
        await loadManifest();
    }
    try {
        switch (name) {
            case 'search_tools': {
                const params = SearchToolsSchema.parse(args);
                const results = await searchTools({
                    query: params.query,
                    limit: params.limit,
                    source: params.source,
                });
                const formatted = formatSearchResults(results, params.includeDefinitions);
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify({
                                query: params.query,
                                resultCount: results.length,
                                results: formatted,
                            }, null, 2),
                        },
                    ],
                };
            }
            case 'refresh_index': {
                const params = RefreshIndexSchema.parse(args);
                const result = await refreshIndex(params);
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(result, null, 2),
                        },
                    ],
                };
            }
            case 'get_manifest_stats': {
                GetManifestStatsSchema.parse(args);
                const stats = getManifestStats();
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify({
                                ...stats,
                                description: `Indexed ${stats.totalTools} tools: ${stats.mcpTools} MCP tools + ${stats.skills} skills. Estimated ${stats.totalTokens} tokens if all loaded.`,
                            }, null, 2),
                        },
                    ],
                };
            }
            default:
                throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
        }
    }
    catch (error) {
        if (error instanceof McpError) {
            throw error;
        }
        if (error instanceof z.ZodError) {
            throw new McpError(ErrorCode.InvalidParams, `Invalid parameters: ${error.errors.map((e) => e.message).join(', ')}`);
        }
        throw new McpError(ErrorCode.InternalError, `Tool execution failed: ${error instanceof Error ? error.message : String(error)}`);
    }
});
// Start server
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('Tool Search MCP Server running on stdio');
}
main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map