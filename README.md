# mcp-server-bluesky

An [MCP (Model Context Protocol)](https://modelcontextprotocol.io) server that exposes Bluesky as three tools any MCP-compatible client (Claude Desktop, Cursor, Continue, Cline, etc.) can call.

Uses the public AT Protocol AppView at `public.api.bsky.app`. **No auth, no API key, no account.**

## Tools

| Tool | Purpose |
|---|---|
| `search_posts` | Query Bluesky posts with sort/language/time filters |
| `author_feed` | Fetch a user's recent posts (with reply/media filters) |
| `user_profile` | Fetch a user's profile (display name, description, follower counts) |

## Install in Claude Desktop

Edit your Claude Desktop config:

- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
- **Linux**: `~/.config/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "bluesky": {
      "command": "npx",
      "args": ["-y", "mcp-server-bluesky"]
    }
  }
}
```

Restart Claude Desktop. The three Bluesky tools appear under the 🔌 menu.

## Install in Cursor / Continue / Cline

Same format:

```json
{
  "mcpServers": {
    "bluesky": { "command": "npx", "args": ["-y", "mcp-server-bluesky"] }
  }
}
```

## Example prompts

> "What's the conversation on Bluesky about AT Protocol this week? Search for atproto and group the top 25 by theme."

> "Pull @bsky.app's last 20 posts (no replies) and summarize what they're announcing."

> "Get the profile for jay.bsky.team and tell me their follower count + post cadence."

## Output shape

Posts are flat and easy for an LLM to scan:

```json
{
  "uri": "at://did:plc:abc123/app.bsky.feed.post/3kabcdef",
  "web_url": "https://bsky.app/profile/alice.bsky.social/post/3kabcdef",
  "author_handle": "alice.bsky.social",
  "author_display_name": "Alice",
  "text": "Hello Bluesky! This is my first post. #atproto",
  "language": "en",
  "created_at": "2026-05-10T12:00:00.000Z",
  "like_count": 42,
  "repost_count": 7,
  "reply_count": 3,
  "hashtags": ["atproto"]
}
```

Profiles return: `did, handle, display_name, description, avatar, banner, followers_count, follows_count, posts_count, indexed_at, web_url`.

## Run locally

```bash
git clone https://github.com/richmond218/mcp-server-bluesky
cd mcp-server-bluesky
npm install
npm run build
node dist/main.js
```

Quick test from a shell:

```bash
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | node dist/main.js
```

## Tests

```bash
npm test
```

14 tests across the transform layer (post + profile shape), the 3-tool dispatcher (end-to-end with mocked fetch), and the tool definitions (schema sanity checks).

## Architecture

```
src/
  main.ts             MCP stdio server — registers tools + dispatches calls
  tool-definitions.ts JSON Schema for each tool (what MCP clients see)
  tools/index.ts      Single async dispatcher; one runner per tool
  bluesky/client.ts   AT Protocol XRPC client (searchPosts, getAuthorFeed, getProfile)
  bluesky/types.ts    Raw response shapes
  transform.ts        Convert raw post/profile views into flat output
  types.ts            Zod schemas for input validation
```

## Sister servers

- [`mcp-server-hn`](https://github.com/richmond218/mcp-server-hn) — same shape, for Hacker News

## License

MIT
