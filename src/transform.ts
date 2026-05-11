import type { BskyPostView, GetProfileResponse } from "./bluesky/types.js";
import type { PostOutput, ProfileOutput } from "./types.js";

export function postUriToWebUrl(uri: string, handle: string): string {
  const match = uri.match(/^at:\/\/[^/]+\/app\.bsky\.feed\.post\/([^/]+)$/);
  if (!match?.[1]) return `https://bsky.app/profile/${handle}`;
  return `https://bsky.app/profile/${handle}/post/${match[1]}`;
}

export function transformPost(post: BskyPostView): PostOutput {
  const record = post.record;
  const reply = record.reply;

  const mentions: string[] = [];
  const links: string[] = [];
  const hashtags: string[] = [];
  for (const facet of record.facets ?? []) {
    for (const feature of facet.features) {
      switch (feature.$type) {
        case "app.bsky.richtext.facet#mention":
          mentions.push(feature.did);
          break;
        case "app.bsky.richtext.facet#link":
          links.push(feature.uri);
          break;
        case "app.bsky.richtext.facet#tag":
          hashtags.push(feature.tag);
          break;
      }
    }
  }

  let has_media = false;
  const embed_images: PostOutput["embed_images"] = [];
  let embed_external_url: string | undefined;
  let embed_external_title: string | undefined;
  if (post.embed) {
    switch (post.embed.$type) {
      case "app.bsky.embed.images#view":
        has_media = true;
        for (const img of post.embed.images) {
          embed_images.push({ url: img.fullsize, alt: img.alt });
        }
        break;
      case "app.bsky.embed.external#view":
        embed_external_url = post.embed.external.uri;
        embed_external_title = post.embed.external.title;
        break;
      case "app.bsky.embed.video#view":
        has_media = true;
        break;
      case "app.bsky.embed.recordWithMedia#view":
        has_media = true;
        break;
    }
  }

  const out: PostOutput = {
    uri: post.uri,
    web_url: postUriToWebUrl(post.uri, post.author.handle),
    author_handle: post.author.handle,
    text: record.text ?? "",
    created_at: record.createdAt,
  };

  if (post.cid) out.cid = post.cid;
  if (post.author.did) out.author_did = post.author.did;
  if (post.author.displayName) out.author_display_name = post.author.displayName;
  if (record.langs?.[0]) out.language = record.langs[0];
  if (post.indexedAt) out.indexed_at = post.indexedAt;
  if (post.replyCount !== undefined) out.reply_count = post.replyCount;
  if (post.repostCount !== undefined) out.repost_count = post.repostCount;
  if (post.likeCount !== undefined) out.like_count = post.likeCount;
  if (post.quoteCount !== undefined) out.quote_count = post.quoteCount;
  if (reply) {
    out.is_reply = true;
    if (reply.root?.uri) out.reply_root_uri = reply.root.uri;
    if (reply.parent?.uri) out.reply_parent_uri = reply.parent.uri;
  }
  if (mentions.length) out.mentions = mentions;
  if (links.length) out.links = links;
  if (hashtags.length) out.hashtags = hashtags;
  if (embed_images.length) out.embed_images = embed_images;
  if (embed_external_url) out.embed_external_url = embed_external_url;
  if (embed_external_title) out.embed_external_title = embed_external_title;
  if (has_media) out.has_media = has_media;
  return out;
}

export function transformProfile(profile: GetProfileResponse): ProfileOutput {
  const out: ProfileOutput = {
    did: profile.did,
    handle: profile.handle,
    web_url: `https://bsky.app/profile/${profile.handle}`,
  };
  if (profile.displayName) out.display_name = profile.displayName;
  if (profile.description) out.description = profile.description;
  if (profile.avatar) out.avatar = profile.avatar;
  if (profile.banner) out.banner = profile.banner;
  if (profile.followersCount !== undefined) out.followers_count = profile.followersCount;
  if (profile.followsCount !== undefined) out.follows_count = profile.followsCount;
  if (profile.postsCount !== undefined) out.posts_count = profile.postsCount;
  if (profile.indexedAt) out.indexed_at = profile.indexedAt;
  return out;
}
