import { describe, it, expect } from "vitest";
import { BlueskyClient } from "../src/bluesky/client.js";
import { runTool } from "../src/tools/index.js";
import { SEARCH_RESPONSE_PAGE_1, AUTHOR_FEED_RESPONSE } from "./fixtures.js";
import { PROFILE_ALICE } from "./extra-fixtures.js";

function makeMockClient(): BlueskyClient {
  const fetchImpl = (async (input: string | URL) => {
    const url = String(input);
    if (url.includes("app.bsky.feed.searchPosts")) {
      return new Response(JSON.stringify(SEARCH_RESPONSE_PAGE_1));
    }
    if (url.includes("app.bsky.feed.getAuthorFeed")) {
      return new Response(JSON.stringify(AUTHOR_FEED_RESPONSE));
    }
    if (url.includes("app.bsky.actor.getProfile")) {
      return new Response(JSON.stringify(PROFILE_ALICE));
    }
    return new Response("", { status: 404 });
  }) as unknown as typeof fetch;
  return new BlueskyClient({ fetchImpl, maxRetries: 0 });
}

describe("runTool('search_posts')", () => {
  it("returns transformed posts for a query", async () => {
    const result = (await runTool(
      "search_posts",
      { query: "atproto", sort: "latest", limit: 10 },
      makeMockClient(),
    )) as { query: string; posts: Array<{ author_handle: string }> };
    expect(result.query).toBe("atproto");
    expect(result.posts.length).toBeGreaterThan(0);
    expect(result.posts[0]?.author_handle).toBe("alice.bsky.social");
  });

  it("rejects when query is missing", async () => {
    await expect(runTool("search_posts", {}, makeMockClient())).rejects.toThrow();
  });
});

describe("runTool('author_feed')", () => {
  it("returns transformed posts from feed entries", async () => {
    const result = (await runTool(
      "author_feed",
      { actor: "alice.bsky.social" },
      makeMockClient(),
    )) as { actor: string; posts: unknown[] };
    expect(result.actor).toBe("alice.bsky.social");
    expect(result.posts.length).toBeGreaterThan(0);
  });
});

describe("runTool('user_profile')", () => {
  it("returns transformed profile", async () => {
    const result = (await runTool(
      "user_profile",
      { actor: "alice.bsky.social" },
      makeMockClient(),
    )) as { handle: string; followers_count?: number };
    expect(result.handle).toBe("alice.bsky.social");
    expect(result.followers_count).toBe(1200);
  });
});
