# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-01-07

### Added

- Initial release of Tool Search MCP Plugin
- **search_tools** - Natural language search with BM25 relevance ranking
- **refresh_index** - Rebuild tool index on demand
- **get_manifest_stats** - View index statistics
- BM25 search algorithm (same as Anthropic recommends)
- Regex fallback search for exact matches
- MCP tool scanner (scans `.mcp.json` files)
- Skill scanner (parses `SKILL.md` frontmatter)
- Persistent manifest caching
- Keyword extraction with stop word filtering
- Token estimation for indexed tools
- Skill documentation (`/tool-search`)

### Performance

- Index build: ~66ms for 61 tools
- Search latency: <10ms
- Manifest load: <5ms

### References

- Based on [Anthropic's Tool Search Pattern](https://www.anthropic.com/engineering/advanced-tool-use)
- Achieves 85-95% token reduction as documented by Anthropic

## [Unreleased]

### Planned

- Embedding-based semantic search option
- Partial index updates (incremental refresh)
- Tool usage analytics
- Custom keyword boosting
- Project-specific tool profiles
