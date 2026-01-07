/**
 * refresh_index implementation
 */

import type { RefreshParams, RefreshResult } from '../types/manifest.js';
import { rebuildManifest, getManifestStats } from '../indexer/manifest.js';

/**
 * Refresh the tool search index
 */
export async function refreshIndex(params: RefreshParams): Promise<RefreshResult> {
  const startTime = Date.now();

  try {
    // Rebuild manifest (sources filter can be added later for partial rebuilds)
    await rebuildManifest();

    const stats = getManifestStats();

    return {
      success: true,
      message: `Index refreshed: ${stats.totalTools} tools indexed (${stats.mcpTools} MCP, ${stats.skills} skills)`,
      statistics: stats,
      duration_ms: Date.now() - startTime,
    };
  } catch (error) {
    return {
      success: false,
      message: `Index refresh failed: ${error instanceof Error ? error.message : String(error)}`,
      statistics: getManifestStats(),
      duration_ms: Date.now() - startTime,
    };
  }
}
