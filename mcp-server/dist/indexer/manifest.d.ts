/**
 * Manifest Management
 *
 * Builds, loads, and persists the tool manifest.
 */
import type { Manifest, ToolEntry, ManifestStatistics } from '../types/manifest.js';
/**
 * Load manifest from disk or build if not exists
 */
export declare function loadManifest(): Promise<Manifest>;
/**
 * Build manifest by scanning all sources
 */
export declare function buildManifest(): Promise<Manifest>;
/**
 * Get manifest statistics
 */
export declare function getManifestStats(): ManifestStatistics & {
    version: string;
    generatedAt: string;
};
/**
 * Get all tools (for search engine)
 */
export declare function getAllTools(): ToolEntry[];
/**
 * Check if manifest is loaded
 */
export declare function isManifestLoaded(): boolean;
/**
 * Force rebuild of manifest
 */
export declare function rebuildManifest(): Promise<Manifest>;
//# sourceMappingURL=manifest.d.ts.map