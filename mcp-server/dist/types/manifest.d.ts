/**
 * Core manifest types for tool indexing
 */
export interface ToolEntry {
    /** Unique identifier: source:name (e.g., "mcp:vs_generate" or "skill:think") */
    id: string;
    /** Tool/skill name */
    name: string;
    /** Source type */
    source: 'mcp' | 'skill';
    /** Source identifier (MCP server name or skill path) */
    sourceId: string;
    /** Human-readable description */
    description: string;
    /** Extracted and generated keywords for search */
    keywords: string[];
    /** Estimated token count for this tool definition */
    estimatedTokens: number;
    /** Full tool definition (for MCP) or SKILL.md content reference */
    definition: MCPToolDefinition | SkillDefinition;
    /** Timestamp of last index */
    indexedAt: string;
}
export interface MCPToolDefinition {
    type: 'mcp';
    serverName: string;
    inputSchema: Record<string, unknown>;
    fullDescription: string;
}
export interface SkillDefinition {
    type: 'skill';
    skillPath: string;
    frontmatter: {
        name: string;
        description: string;
        version?: string;
    };
    /** First 500 chars of body for context */
    bodyPreview: string;
}
export interface Manifest {
    version: string;
    generatedAt: string;
    tools: ToolEntry[];
    statistics: ManifestStatistics;
}
export interface ManifestStatistics {
    totalTools: number;
    mcpTools: number;
    skills: number;
    totalTokens: number;
}
export interface SearchResult {
    tool: ToolEntry;
    score: number;
    matchedKeywords: string[];
}
export interface SearchParams {
    query: string;
    limit?: number;
    source?: 'all' | 'mcp' | 'skill';
    includeDefinitions?: boolean;
}
export interface RefreshParams {
    force?: boolean;
    sources?: Array<'mcp' | 'skills'>;
}
export interface RefreshResult {
    success: boolean;
    message: string;
    statistics: ManifestStatistics & {
        version: string;
        generatedAt: string;
    };
    duration_ms: number;
}
//# sourceMappingURL=manifest.d.ts.map