/**
 * Keyword Extraction Utilities
 */
// Common stop words to filter out
const STOP_WORDS = new Set([
    'a', 'an', 'the', 'and', 'or', 'but', 'is', 'are', 'was', 'were',
    'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
    'will', 'would', 'could', 'should', 'may', 'might', 'must', 'can',
    'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from', 'as',
    'this', 'that', 'these', 'those', 'it', 'its', 'they', 'them',
    'use', 'used', 'using', 'when', 'where', 'which', 'who', 'what',
    'how', 'why', 'all', 'each', 'every', 'both', 'few', 'more', 'most',
    'other', 'some', 'such', 'only', 'own', 'same', 'than', 'too', 'very',
    'just', 'also', 'any', 'about', 'into', 'over', 'after', 'before',
    'between', 'under', 'again', 'further', 'then', 'once', 'here', 'there',
    'not', 'no', 'nor', 'if', 'so', 'because', 'while', 'although', 'though',
    'tool', 'tools', 'function', 'returns', 'return', 'parameter', 'parameters',
]);
/**
 * Extract keywords from text
 */
export function extractKeywords(text) {
    // Normalize and tokenize
    const words = text
        .toLowerCase()
        .replace(/[^a-z0-9\s_-]/g, ' ')
        .split(/[\s_-]+/)
        .filter((word) => word.length > 2)
        .filter((word) => !STOP_WORDS.has(word));
    // Count frequency
    const freq = new Map();
    for (const word of words) {
        freq.set(word, (freq.get(word) || 0) + 1);
    }
    // Sort by frequency and return unique
    return Array.from(freq.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 20)
        .map(([word]) => word);
}
/**
 * Estimate token count for text
 *
 * Rough approximation: ~4 chars per token for English text
 * JSON and code tend to have more tokens per char
 */
export function estimateTokens(text) {
    // Adjust for JSON/code which has more tokens
    const isJson = text.trim().startsWith('{') || text.trim().startsWith('[');
    const multiplier = isJson ? 3.5 : 4;
    return Math.ceil(text.length / multiplier);
}
/**
 * Tokenize text for search
 */
export function tokenize(text) {
    return text
        .toLowerCase()
        .replace(/[^a-z0-9\s_-]/g, ' ')
        .split(/[\s_-]+/)
        .filter((word) => word.length > 1);
}
/**
 * Calculate simple term frequency
 */
export function termFrequency(terms, document) {
    const docSet = new Set(document);
    const freq = new Map();
    for (const term of terms) {
        if (docSet.has(term)) {
            freq.set(term, (freq.get(term) || 0) + 1);
        }
    }
    return freq;
}
//# sourceMappingURL=keywords.js.map