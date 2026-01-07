/**
 * BM25 Search Engine
 *
 * Implements BM25 (Best Matching 25) algorithm for relevance-ranked search.
 * This is the same algorithm recommended by Anthropic for tool search.
 */
import type { ToolEntry, SearchResult } from '../types/manifest.js';
/**
 * Initialize BM25 index with tool entries
 */
export declare function initializeSearchIndex(tools: ToolEntry[]): void;
/**
 * Search for tools matching query using BM25
 */
export declare function searchBM25(query: string, limit?: number, sourceFilter?: 'mcp' | 'skill'): SearchResult[];
/**
 * Fallback regex search for exact matches
 */
export declare function searchRegex(query: string, limit?: number, sourceFilter?: 'mcp' | 'skill'): SearchResult[];
/**
 * Combined search using BM25 with regex fallback
 */
export declare function search(query: string, limit?: number, sourceFilter?: 'mcp' | 'skill'): SearchResult[];
/**
 * Get current document count
 */
export declare function getDocumentCount(): number;
//# sourceMappingURL=bm25.d.ts.map