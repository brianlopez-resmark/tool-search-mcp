/**
 * search_tools implementation
 */
import { search } from '../search/bm25.js';
/**
 * Search for tools matching query
 */
export async function searchTools(params) {
    const { query, limit = 10, source = 'all' } = params;
    const sourceFilter = source === 'all' ? undefined : source;
    // Use combined BM25 + regex search
    const results = search(query, limit, sourceFilter);
    return results;
}
/**
 * Format search results for output
 */
export function formatSearchResults(results, includeDefinitions = true) {
    return results.map((r) => ({
        id: r.tool.id,
        name: r.tool.name,
        source: r.tool.source,
        sourceId: r.tool.sourceId,
        description: r.tool.description,
        score: Math.round(r.score * 100) / 100,
        matchedKeywords: r.matchedKeywords,
        estimatedTokens: r.tool.estimatedTokens,
        definition: includeDefinitions ? r.tool.definition : undefined,
    }));
}
//# sourceMappingURL=search.js.map