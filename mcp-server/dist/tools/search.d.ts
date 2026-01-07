/**
 * search_tools implementation
 */
import type { SearchResult, SearchParams } from '../types/manifest.js';
/**
 * Search for tools matching query
 */
export declare function searchTools(params: SearchParams): Promise<SearchResult[]>;
/**
 * Format search results for output
 */
export declare function formatSearchResults(results: SearchResult[], includeDefinitions?: boolean): object[];
//# sourceMappingURL=search.d.ts.map