/**
 * Manifest Management
 *
 * Builds, loads, and persists the tool manifest.
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import type { Manifest, ToolEntry, ManifestStatistics } from '../types/manifest.js';
import { scanMCPTools, getKnownMCPTools } from './mcp-scanner.js';
import { scanSkills } from './skill-scanner.js';
import { initializeSearchIndex } from '../search/bm25.js';

const MANIFEST_VERSION = '1.0.0';

// In-memory manifest
let manifest: Manifest | null = null;

/**
 * Get home directory cross-platform
 */
function getHomeDir(): string {
  return process.env.HOME || process.env.USERPROFILE || '';
}

/**
 * Get manifest storage path
 */
function getManifestPath(): string {
  const homeDir = getHomeDir();
  return path.join(homeDir, '.claude/plugins/cache/tool-search/manifests/combined.json');
}

/**
 * Load manifest from disk or build if not exists
 */
export async function loadManifest(): Promise<Manifest> {
  if (manifest) return manifest;

  const manifestPath = getManifestPath();

  try {
    const content = await fs.readFile(manifestPath, 'utf-8');
    manifest = JSON.parse(content) as Manifest;

    // Initialize search index with loaded tools
    initializeSearchIndex(manifest.tools);

    console.error(`Manifest loaded: ${manifest.tools.length} tools`);
    return manifest;
  } catch (error) {
    // Manifest doesn't exist, build it
    console.error('No manifest found, building...');
    return buildManifest();
  }
}

/**
 * Build manifest by scanning all sources
 */
export async function buildManifest(): Promise<Manifest> {
  const startTime = Date.now();
  console.error('Building tool manifest...');

  // Scan all sources in parallel
  const [mcpTools, skills, knownTools] = await Promise.all([
    scanMCPTools(),
    scanSkills(),
    Promise.resolve(getKnownMCPTools()),
  ]);

  // Merge MCP tools (prefer scanned over known, dedupe by id)
  const mcpToolMap = new Map<string, ToolEntry>();
  for (const tool of knownTools) {
    mcpToolMap.set(tool.id, tool);
  }
  for (const tool of mcpTools) {
    // Scanned tools override known tools
    mcpToolMap.set(tool.id, tool);
  }

  const allMcpTools = Array.from(mcpToolMap.values());
  const tools = [...allMcpTools, ...skills];

  // Calculate statistics
  const totalTokens = tools.reduce((sum, t) => sum + t.estimatedTokens, 0);

  manifest = {
    version: MANIFEST_VERSION,
    generatedAt: new Date().toISOString(),
    tools,
    statistics: {
      totalTools: tools.length,
      mcpTools: allMcpTools.length,
      skills: skills.length,
      totalTokens,
    },
  };

  // Persist manifest
  await saveManifest();

  // Initialize search index
  initializeSearchIndex(tools);

  const duration = Date.now() - startTime;
  console.error(
    `Manifest built: ${tools.length} tools (${allMcpTools.length} MCP, ${skills.length} skills) in ${duration}ms`
  );

  return manifest;
}

/**
 * Save manifest to disk
 */
async function saveManifest(): Promise<void> {
  if (!manifest) return;

  const manifestPath = getManifestPath();
  const dir = path.dirname(manifestPath);

  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2));
}

/**
 * Get manifest statistics
 */
export function getManifestStats(): ManifestStatistics & {
  version: string;
  generatedAt: string;
} {
  if (!manifest) {
    return {
      version: 'not loaded',
      generatedAt: 'never',
      totalTools: 0,
      mcpTools: 0,
      skills: 0,
      totalTokens: 0,
    };
  }

  return {
    version: manifest.version,
    generatedAt: manifest.generatedAt,
    ...manifest.statistics,
  };
}

/**
 * Get all tools (for search engine)
 */
export function getAllTools(): ToolEntry[] {
  return manifest?.tools || [];
}

/**
 * Check if manifest is loaded
 */
export function isManifestLoaded(): boolean {
  return manifest !== null;
}

/**
 * Force rebuild of manifest
 */
export async function rebuildManifest(): Promise<Manifest> {
  manifest = null;
  return buildManifest();
}
