/**
 * MCP Tool Scanner
 *
 * Scans MCP server configurations and extracts tool definitions.
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import fg from 'fast-glob';
import type { ToolEntry, MCPToolDefinition } from '../types/manifest.js';
import { extractKeywords, estimateTokens } from '../search/keywords.js';

interface MCPServerConfig {
  command?: string;
  args?: string[];
  type?: 'sse' | 'http' | 'ws';
  url?: string;
  env?: Record<string, string>;
}

interface MCPConfigFile {
  mcpServers?: Record<string, MCPServerConfig>;
  [key: string]: unknown;
}

interface PluginJson {
  name?: string;
  description?: string;
  mcpServers?: Record<string, MCPServerConfig>;
}

/**
 * Get home directory cross-platform
 */
function getHomeDir(): string {
  return process.env.HOME || process.env.USERPROFILE || '';
}

/**
 * Scan for MCP tool definitions from plugin configs
 */
export async function scanMCPTools(): Promise<ToolEntry[]> {
  const tools: ToolEntry[] = [];
  const homeDir = getHomeDir();

  // Locations to scan for MCP configs
  const configPatterns = [
    // Plugin .mcp.json files
    path.join(homeDir, '.claude/plugins/cache/**/.mcp.json'),
    // Marketplace plugins
    path.join(homeDir, '.claude/plugins/marketplaces/**/.mcp.json'),
  ];

  for (const pattern of configPatterns) {
    const files = await fg(pattern, {
      absolute: true,
      ignore: ['**/node_modules/**'],
      dot: true,
    });

    for (const file of files) {
      try {
        const content = await fs.readFile(file, 'utf-8');
        const config: MCPConfigFile = JSON.parse(content);

        const servers = config.mcpServers || config;

        for (const [serverName, serverConfig] of Object.entries(servers)) {
          if (typeof serverConfig !== 'object' || serverConfig === null) continue;
          if (!('command' in serverConfig) && !('type' in serverConfig)) continue;

          // Try to get more context from nearby plugin.json
          const pluginJsonPath = path.join(path.dirname(file), '.claude-plugin', 'plugin.json');
          let pluginInfo: PluginJson = {};
          try {
            const pluginContent = await fs.readFile(pluginJsonPath, 'utf-8');
            pluginInfo = JSON.parse(pluginContent);
          } catch {
            // No plugin.json, that's fine
          }

          const description =
            pluginInfo.description || `MCP server: ${serverName} from ${path.basename(path.dirname(file))}`;

          const entry: ToolEntry = {
            id: `mcp:${serverName}`,
            name: serverName,
            source: 'mcp',
            sourceId: serverName,
            description,
            keywords: extractKeywords(`${serverName} ${description}`),
            estimatedTokens: 500, // Default estimate for server definition
            definition: {
              type: 'mcp',
              serverName,
              inputSchema: {},
              fullDescription: description,
            },
            indexedAt: new Date().toISOString(),
          };

          tools.push(entry);
        }
      } catch (error) {
        console.error(`Failed to parse ${file}:`, error);
      }
    }
  }

  return tools;
}

/**
 * Index tools from a known MCP server with tool definitions
 *
 * This is used when we have actual tool definitions (e.g., from calling listTools)
 */
export function indexMCPServerTools(
  serverName: string,
  toolDefs: Array<{
    name: string;
    description: string;
    inputSchema?: unknown;
  }>
): ToolEntry[] {
  return toolDefs.map((tool) => {
    const fullDef = JSON.stringify(tool);

    return {
      id: `mcp:${serverName}:${tool.name}`,
      name: tool.name,
      source: 'mcp' as const,
      sourceId: serverName,
      description: tool.description || `Tool from ${serverName}`,
      keywords: extractKeywords(`${serverName} ${tool.name} ${tool.description || ''}`),
      estimatedTokens: estimateTokens(fullDef),
      definition: {
        type: 'mcp' as const,
        serverName,
        inputSchema: (tool.inputSchema as Record<string, unknown>) || {},
        fullDescription: tool.description || '',
      },
      indexedAt: new Date().toISOString(),
    };
  });
}

/**
 * Hardcoded tool definitions for known MCP servers
 *
 * Since we can't easily query running servers, we maintain a list of
 * well-known tools from common MCP servers.
 */
export function getKnownMCPTools(): ToolEntry[] {
  const knownServers: Array<{
    server: string;
    tools: Array<{ name: string; description: string }>;
  }> = [
    {
      server: 'verbalized-sampling',
      tools: [
        { name: 'vs_generate', description: 'Generate diverse options with probability weights' },
        { name: 'vs_process_response', description: 'Process LLM response and create distribution' },
        { name: 'vs_sample', description: 'Randomly sample from distribution' },
        { name: 'vs_select', description: 'Select specific items from distribution' },
        { name: 'vs_argmax', description: 'Get highest probability item' },
        { name: 'vs_top_k', description: 'Get top k items from distribution' },
        { name: 'vs_get', description: 'Retrieve stored distribution' },
        { name: 'vs_list', description: 'List all distributions' },
        { name: 'vs_clear', description: 'Clear all distributions' },
      ],
    },
    {
      server: 'sequential-thinking',
      tools: [
        {
          name: 'sequentialthinking',
          description: 'Dynamic problem-solving through sequential thoughts with revision support',
        },
      ],
    },
    {
      server: 'Context7',
      tools: [
        { name: 'resolve-library-id', description: 'Resolve package name to Context7 library ID' },
        { name: 'get-library-docs', description: 'Fetch documentation for a library' },
      ],
    },
  ];

  const tools: ToolEntry[] = [];

  for (const { server, tools: serverTools } of knownServers) {
    for (const tool of serverTools) {
      tools.push({
        id: `mcp:${server}:${tool.name}`,
        name: tool.name,
        source: 'mcp',
        sourceId: server,
        description: tool.description,
        keywords: extractKeywords(`${server} ${tool.name} ${tool.description}`),
        estimatedTokens: 400,
        definition: {
          type: 'mcp',
          serverName: server,
          inputSchema: {},
          fullDescription: tool.description,
        },
        indexedAt: new Date().toISOString(),
      });
    }
  }

  return tools;
}
