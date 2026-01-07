/**
 * Skill Scanner
 *
 * Scans skill directories and extracts SKILL.md metadata.
 */
import type { ToolEntry } from '../types/manifest.js';
/**
 * Scan for skill definitions
 */
export declare function scanSkills(): Promise<ToolEntry[]>;
/**
 * Get skill count by source
 */
export declare function getSkillStats(): Promise<{
    user: number;
    plugin: number;
    marketplace: number;
}>;
//# sourceMappingURL=skill-scanner.d.ts.map