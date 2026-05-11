import { z } from "zod";

export const ToolNameSchema = z.enum(["search_posts", "author_feed", "user_profile"]);
export type ToolName = z.infer<typeof ToolNameSchema>;

export const SearchPostsArgsSchema = z.object({
  query: z.string().min(1),
  sort: z.enum(["top", "latest"]).default("latest"),
  language: z.string().min(2).max(10).optional(),
  since: z.string().optional().describe("ISO 8601 datetime lower bound"),
  until: z.string().optional().describe("ISO 8601 datetime upper bound"),
  limit: z.number().int().min(1).max(100).default(25),
});
export type SearchPostsArgs = z.infer<typeof SearchPostsArgsSchema>;

export const AuthorFeedArgsSchema = z.object({
  actor: z.string().min(1).describe("Bluesky handle (e.g. bsky.app) or DID"),
  filter: z.enum([
    "posts_with_replies",
    "posts_no_replies",
    "posts_with_media",
    "posts_and_author_threads",
  ]).default("posts_no_replies"),
  limit: z.number().int().min(1).max(100).default(25),
});
export type AuthorFeedArgs = z.infer<typeof AuthorFeedArgsSchema>;

export const UserProfileArgsSchema = z.object({
  actor: z.string().min(1).describe("Bluesky handle or DID"),
});
export type UserProfileArgs = z.infer<typeof UserProfileArgsSchema>;

// ---------- Public outputs ----------

export const PostOutputSchema = z.object({
  uri: z.string(),
  cid: z.string().optional(),
  web_url: z.string(),
  author_handle: z.string(),
  author_did: z.string().optional(),
  author_display_name: z.string().optional(),
  text: z.string(),
  language: z.string().optional(),
  created_at: z.string(),
  indexed_at: z.string().optional(),
  reply_count: z.number().int().optional(),
  repost_count: z.number().int().optional(),
  like_count: z.number().int().optional(),
  quote_count: z.number().int().optional(),
  is_reply: z.boolean().optional(),
  reply_root_uri: z.string().optional(),
  reply_parent_uri: z.string().optional(),
  mentions: z.array(z.string()).optional(),
  links: z.array(z.string()).optional(),
  hashtags: z.array(z.string()).optional(),
  embed_images: z.array(z.object({ url: z.string(), alt: z.string().optional() })).optional(),
  embed_external_url: z.string().optional(),
  embed_external_title: z.string().optional(),
  has_media: z.boolean().optional(),
});
export type PostOutput = z.infer<typeof PostOutputSchema>;

export const ProfileOutputSchema = z.object({
  did: z.string(),
  handle: z.string(),
  display_name: z.string().optional(),
  description: z.string().optional(),
  avatar: z.string().optional(),
  banner: z.string().optional(),
  followers_count: z.number().int().optional(),
  follows_count: z.number().int().optional(),
  posts_count: z.number().int().optional(),
  indexed_at: z.string().optional(),
  web_url: z.string(),
});
export type ProfileOutput = z.infer<typeof ProfileOutputSchema>;
