/**
 * BM25 Search Engine
 *
 * Implements BM25 (Best Matching 25) algorithm for relevance-ranked search.
 * This is the same algorithm recommended by Anthropic for tool search.
 */

import type { ToolEntry, SearchResult } from '../types/manifest.js';
import { tokenize } from './keywords.js';

// BM25 parameters (standard values)
const K1 = 1.2; // Term frequency saturation
const B = 0.75; // Document length normalization

// In-memory index
let documents: ToolEntry[] = [];
let tokenizedDocs: string[][] = [];
let avgDocLength = 0;
let idfCache: Map<string, number> = new Map();

/**
 * Initialize BM25 index with tool entries
 */
export function initializeSearchIndex(tools: ToolEntry[]): void {
  documents = tools;

  // Tokenize all documents
  tokenizedDocs = tools.map((tool) =>
    tokenize(`${tool.name} ${tool.description} ${tool.keywords.join(' ')}`)
  );

  // Calculate average document length
  const totalLength = tokenizedDocs.reduce((sum, doc) => sum + doc.length, 0);
  avgDocLength = tokenizedDocs.length > 0 ? totalLength / tokenizedDocs.length : 0;

  // Precompute IDF for all terms
  idfCache = computeIDF(tokenizedDocs);

  console.error(`Search index initialized with ${tools.length} documents`);
}

/**
 * Compute Inverse Document Frequency for all terms
 */
function computeIDF(docs: string[][]): Map<string, number> {
  const N = docs.length;
  const docFreq = new Map<string, number>();

  // Count document frequency for each term
  for (const doc of docs) {
    const uniqueTerms = new Set(doc);
    for (const term of uniqueTerms) {
      docFreq.set(term, (docFreq.get(term) || 0) + 1);
    }
  }

  // Compute IDF: log((N - df + 0.5) / (df + 0.5))
  const idf = new Map<string, number>();
  for (const [term, df] of docFreq) {
    idf.set(term, Math.log((N - df + 0.5) / (df + 0.5) + 1));
  }

  return idf;
}

/**
 * Calculate BM25 score for a document given query terms
 */
function bm25Score(queryTerms: string[], docIndex: number): number {
  const doc = tokenizedDocs[docIndex];
  if (!doc) return 0;

  const docLength = doc.length;
  const termFreq = new Map<string, number>();

  // Count term frequency in document
  for (const term of doc) {
    termFreq.set(term, (termFreq.get(term) || 0) + 1);
  }

  let score = 0;

  for (const term of queryTerms) {
    const tf = termFreq.get(term) || 0;
    const idf = idfCache.get(term) || 0;

    if (tf > 0 && idf > 0) {
      // BM25 formula
      const numerator = tf * (K1 + 1);
      const denominator = tf + K1 * (1 - B + B * (docLength / avgDocLength));
      score += idf * (numerator / denominator);
    }
  }

  return score;
}

/**
 * Search for tools matching query using BM25
 */
export function searchBM25(
  query: string,
  limit: number = 10,
  sourceFilter?: 'mcp' | 'skill'
): SearchResult[] {
  if (documents.length === 0) {
    console.error('Search index not initialized');
    return [];
  }

  // Tokenize query
  const queryTerms = tokenize(query);

  if (queryTerms.length === 0) {
    return [];
  }

  // Score all documents
  const results: SearchResult[] = documents
    .map((tool, index) => {
      const score = bm25Score(queryTerms, index);
      const matchedKeywords = tool.keywords.filter((kw) =>
        queryTerms.some((qt) => kw.toLowerCase().includes(qt))
      );

      return { tool, score, matchedKeywords };
    })
    .filter((r) => r.score > 0)
    .filter((r) => !sourceFilter || r.tool.source === sourceFilter)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return results;
}

/**
 * Fallback regex search for exact matches
 */
export function searchRegex(
  query: string,
  limit: number = 10,
  sourceFilter?: 'mcp' | 'skill'
): SearchResult[] {
  const queryLower = query.toLowerCase();
  const queryWords = tokenize(query);

  const results: SearchResult[] = documents
    .filter((tool) => !sourceFilter || tool.source === sourceFilter)
    .map((tool) => {
      const searchText =
        `${tool.name} ${tool.description} ${tool.keywords.join(' ')}`.toLowerCase();

      // Score based on matches
      let score = 0;
      const matchedKeywords: string[] = [];

      for (const word of queryWords) {
        if (searchText.includes(word)) {
          score += 1;
          // Find matching keywords
          tool.keywords.forEach((kw) => {
            if (kw.toLowerCase().includes(word) && !matchedKeywords.includes(kw)) {
              matchedKeywords.push(kw);
            }
          });
        }
        // Bonus for exact name match
        if (tool.name.toLowerCase().includes(word)) {
          score += 2;
        }
      }

      // Bonus for full query match
      if (searchText.includes(queryLower)) {
        score += 3;
      }

      return { tool, score, matchedKeywords };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return results;
}

/**
 * Combined search using BM25 with regex fallback
 */
export function search(
  query: string,
  limit: number = 10,
  sourceFilter?: 'mcp' | 'skill'
): SearchResult[] {
  // Try BM25 first
  let results = searchBM25(query, limit * 2, sourceFilter);

  if (results.length < limit) {
    // Supplement with regex matches
    const regexResults = searchRegex(query, limit, sourceFilter);

    // Merge, avoiding duplicates
    const seen = new Set(results.map((r) => r.tool.id));
    for (const r of regexResults) {
      if (!seen.has(r.tool.id)) {
        results.push(r);
        seen.add(r.tool.id);
      }
    }
  }

  return results.slice(0, limit);
}

/**
 * Get current document count
 */
export function getDocumentCount(): number {
  return documents.length;
}
