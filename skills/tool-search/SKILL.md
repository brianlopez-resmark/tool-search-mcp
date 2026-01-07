---
name: tool-search
description: This skill provides intelligent on-demand tool discovery to reduce context token usage by 85%. Use when starting conversations, looking for specific tool capabilities, or optimizing context window. Triggers on "find a tool", "search for tools", "what tools can", "reduce context", or mentions of searching MCP tools or skills.
version: 1.0.0
---

# Tool Search

Reduce context token consumption by searching for relevant tools on-demand instead of loading all tools upfront.

**Implementation**: Based on [Anthropic's Tool Search Pattern](https://www.anthropic.com/engineering/advanced-tool-use)

## Token Savings

| Scenario | Before | After | Savings |
|----------|--------|-------|---------|
| Full tool load | 150k tokens | 150k tokens | 0% |
| Targeted search | 150k tokens | 15k tokens | **90%** |
| Multiple searches | 150k tokens | 25k tokens | **83%** |

## Usage

### Search for Tools

```
search_tools(query: "your natural language query")
```

**Examples:**
- `search_tools(query: "create and manage files")` - filesystem operations
- `search_tools(query: "jira issue tracking")` - Jira MCP tools
- `search_tools(query: "brainstorming ideas")` - creative skills like vs:brainstorm
- `search_tools(query: "pdf manipulation")` - document skills
- `search_tools(query: "browser automation")` - playwright tools

### Filter by Source

```
search_tools(query: "database operations", source: "mcp")
search_tools(query: "thinking frameworks", source: "skill")
```

### Check Index Statistics

```
get_manifest_stats()
```

Returns:
- Total indexed tools
- MCP tools vs skills breakdown
- Total estimated tokens
- Last index time

### Refresh Index

When new tools or skills are installed:

```
refresh_index(force: true)
```

## Integration Pattern

1. **At conversation start**: Search for relevant tools based on user intent
2. **Load only matching tools**: Dramatically reduce token consumption
3. **Search again as needed**: Find additional tools during conversation

## How It Works

1. **Indexing**: Scans all MCP servers and skills directories
2. **BM25 Search**: Uses probabilistic relevance ranking (same algorithm Anthropic uses)
3. **Keyword Extraction**: Automatic keyword generation for better matching
4. **Caching**: Manifest persists across sessions for fast startup

## What Gets Indexed

- **MCP Tools**: From `~/.claude/plugins/cache/**/.mcp.json`
- **User Skills**: From `~/.claude/skills/*/SKILL.md`
- **Plugin Skills**: From `~/.claude/plugins/cache/**/skills/*/SKILL.md`
