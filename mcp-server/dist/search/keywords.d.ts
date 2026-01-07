/**
 * Keyword Extraction Utilities
 */
/**
 * Extract keywords from text
 */
export declare function extractKeywords(text: string): string[];
/**
 * Estimate token count for text
 *
 * Rough approximation: ~4 chars per token for English text
 * JSON and code tend to have more tokens per char
 */
export declare function estimateTokens(text: string): number;
/**
 * Tokenize text for search
 */
export declare function tokenize(text: string): string[];
/**
 * Calculate simple term frequency
 */
export declare function termFrequency(terms: string[], document: string[]): Map<string, number>;
//# sourceMappingURL=keywords.d.ts.map