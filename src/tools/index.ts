import {
  AuthorFeedArgsSchema,
  SearchPostsArgsSchema,
  UserProfileArgsSchema,
  type ToolName,
} from "../types.js";
import { BlueskyClient } from "../bluesky/client.js";
import { transformPost, transformProfile } from "../transform.js";

export async function runTool(tool: ToolName, args: unknown, client: BlueskyClient): Promise<unknown> {
  switch (tool) {
    case "search_posts":
      return runSearchPosts(args, client);
    case "author_feed":
      return runAuthorFeed(args, client);
    case "user_profile":
      return runUserProfile(args, client);
  }
}

async function runSearchPosts(rawArgs: unknown, client: BlueskyClient) {
  const args = SearchPostsArgsSchema.parse(rawArgs);
  const opts: Parameters<BlueskyClient["searchPosts"]>[1] = {
    sort: args.sort,
    limit: args.limit,
  };
  if (args.language !== undefined) opts.lang = args.language;
  if (args.since !== undefined) opts.since = args.since;
  if (args.until !== undefined) opts.until = args.until;
  const res = await client.searchPosts(args.query, opts);
  const posts = (res.posts ?? []).map(transformPost);
  return {
    query: args.query,
    sort: args.sort,
    returned: posts.length,
    posts,
  };
}

async function runAuthorFeed(rawArgs: unknown, client: BlueskyClient) {
  const args = AuthorFeedArgsSchema.parse(rawArgs);
  const res = await client.getAuthorFeed(args.actor, {
    filter: args.filter,
    limit: args.limit,
  });
  const posts = (res.feed ?? []).map((entry) => transformPost(entry.post));
  return {
    actor: args.actor,
    filter: args.filter,
    returned: posts.length,
    posts,
  };
}

async function runUserProfile(rawArgs: unknown, client: BlueskyClient) {
  const args = UserProfileArgsSchema.parse(rawArgs);
  try {
    const raw = await client.getProfile(args.actor);
    return transformProfile(raw);
  } catch (err) {
    if (err instanceof Error && /404|not.?found/i.test(err.message)) {
      return { actor: args.actor, not_found: true };
    }
    throw err;
  }
}
