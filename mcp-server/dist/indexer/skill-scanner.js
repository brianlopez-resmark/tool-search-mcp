/**
 * Skill Scanner
 *
 * Scans skill directories and extracts SKILL.md metadata.
 */
import * as fs from 'fs/promises';
import * as path from 'path';
import fg from 'fast-glob';
import matter from 'gray-matter';
import { extractKeywords, estimateTokens } from '../search/keywords.js';
/**
 * Get home directory cross-platform
 */
function getHomeDir() {
    return process.env.HOME || process.env.USERPROFILE || '';
}
/**
 * Scan for skill definitions
 */
export async function scanSkills() {
    const tools = [];
    const homeDir = getHomeDir();
    const seenSkills = new Set();
    // Skill locations in priority order
    const skillPatterns = [
        // User skills (highest priority)
        path.join(homeDir, '.claude/skills/*/SKILL.md'),
        // Plugin skills
        path.join(homeDir, '.claude/plugins/cache/**/skills/*/SKILL.md'),
        // Marketplace skills
        path.join(homeDir, '.claude/plugins/marketplaces/**/skills/*/SKILL.md'),
    ];
    for (const pattern of skillPatterns) {
        const files = await fg(pattern, {
            absolute: true,
            ignore: ['**/node_modules/**'],
            dot: true,
        });
        for (const file of files) {
            try {
                const content = await fs.readFile(file, 'utf-8');
                const { data, content: body } = matter(content);
                const frontmatter = data;
                if (!frontmatter.name || !frontmatter.description) {
                    console.error(`Invalid skill frontmatter in ${file}`);
                    continue;
                }
                // Extract skill name from directory
                const skillDir = path.dirname(file);
                const skillName = path.basename(skillDir);
                // Skip duplicates (user skills take priority)
                const skillKey = frontmatter.name.toLowerCase();
                if (seenSkills.has(skillKey)) {
                    continue;
                }
                seenSkills.add(skillKey);
                // Determine source location for context
                let sourceContext = 'user';
                if (file.includes('/plugins/cache/')) {
                    const match = file.match(/plugins\/cache\/([^/]+)/);
                    sourceContext = match ? `plugin:${match[1]}` : 'plugin';
                }
                else if (file.includes('/plugins/marketplaces/')) {
                    sourceContext = 'marketplace';
                }
                // Generate keywords from name, description, triggers, and body
                const triggersText = frontmatter.triggers?.join(' ') || '';
                const searchText = `${frontmatter.name} ${frontmatter.description} ${triggersText} ${body.substring(0, 1000)}`;
                const entry = {
                    id: `skill:${skillName}`,
                    name: frontmatter.name,
                    source: 'skill',
                    sourceId: `${sourceContext}:${skillDir}`,
                    description: frontmatter.description,
                    keywords: extractKeywords(searchText),
                    estimatedTokens: estimateTokens(content),
                    definition: {
                        type: 'skill',
                        skillPath: file,
                        frontmatter: {
                            name: frontmatter.name,
                            description: frontmatter.description,
                            version: frontmatter.version,
                        },
                        bodyPreview: body.substring(0, 500).trim(),
                    },
                    indexedAt: new Date().toISOString(),
                };
                tools.push(entry);
            }
            catch (error) {
                console.error(`Failed to parse skill ${file}:`, error);
            }
        }
    }
    return tools;
}
/**
 * Get skill count by source
 */
export async function getSkillStats() {
    const homeDir = getHomeDir();
    const stats = { user: 0, plugin: 0, marketplace: 0 };
    const patterns = [
        { pattern: path.join(homeDir, '.claude/skills/*/SKILL.md'), key: 'user' },
        { pattern: path.join(homeDir, '.claude/plugins/cache/**/skills/*/SKILL.md'), key: 'plugin' },
        {
            pattern: path.join(homeDir, '.claude/plugins/marketplaces/**/skills/*/SKILL.md'),
            key: 'marketplace',
        },
    ];
    for (const { pattern, key } of patterns) {
        const files = await fg(pattern, { ignore: ['**/node_modules/**'], dot: true });
        stats[key] = files.length;
    }
    return stats;
}
//# sourceMappingURL=skill-scanner.js.map