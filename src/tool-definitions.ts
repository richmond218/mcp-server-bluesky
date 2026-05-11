export const TOOL_DEFINITIONS = [
  {
    name: "search_posts",
    description:
      "Search Bluesky posts by query string. Supports sort (top/latest), language filter, and ISO-datetime since/until bounds. Returns flat post records with mentions, hashtags, links, and embed info.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", minLength: 1, description: "Search query." },
        sort: {
          type: "string",
          enum: ["top", "latest"],
          description: "Order by relevance (top) or recency (latest).",
          default: "latest",
        },
        language: {
          type: "string",
          description: "BCP-47 language code, e.g. 'en'.",
        },
        since: {
          type: "string",
          description: "ISO 8601 datetime lower bound on creation time.",
        },
        until: {
          type: "string",
          description: "ISO 8601 datetime upper bound on creation time.",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 100,
          description: "Maximum posts to return.",
          default: 25,
        },
      },
      required: ["query"],
    },
  },
  {
    name: "author_feed",
    description:
      "Fetch a Bluesky user's recent posts. The filter controls reply/media handling. Accepts either a handle (e.g. bsky.app) or a DID.",
    inputSchema: {
      type: "object",
      properties: {
        actor: {
          type: "string",
          minLength: 1,
          description: "Bluesky handle (bsky.app) or DID (did:plc:...).",
        },
        filter: {
          type: "string",
          enum: [
            "posts_with_replies",
            "posts_no_replies",
            "posts_with_media",
            "posts_and_author_threads",
          ],
          description: "Which subset of the author's posts to include.",
          default: "posts_no_replies",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 100,
          description: "Maximum posts to return.",
          default: 25,
        },
      },
      required: ["actor"],
    },
  },
  {
    name: "user_profile",
    description:
      "Fetch a Bluesky user's profile: display name, description, follower/post counts, avatar, banner. Accepts handle or DID.",
    inputSchema: {
      type: "object",
      properties: {
        actor: {
          type: "string",
          minLength: 1,
          description: "Bluesky handle or DID.",
        },
      },
      required: ["actor"],
    },
  },
] as const;
