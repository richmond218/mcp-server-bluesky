import { describe, it, expect } from "vitest";
import { transformPost, transformProfile, postUriToWebUrl } from "../src/transform.js";
import { POST_PLAIN, POST_REPLY, POST_WITH_IMAGE, POST_WITH_LINK, POST_WITH_MENTION } from "./fixtures.js";
import { PROFILE_ALICE } from "./extra-fixtures.js";

describe("postUriToWebUrl", () => {
  it("constructs the canonical https URL for a valid at:// URI", () => {
    expect(postUriToWebUrl("at://did:plc:abc/app.bsky.feed.post/3kxyz", "alice.bsky.social")).toBe(
      "https://bsky.app/profile/alice.bsky.social/post/3kxyz",
    );
  });
});

describe("transformPost", () => {
  it("flattens basic post into output shape", () => {
    const out = transformPost(POST_PLAIN);
    expect(out.author_handle).toBe("alice.bsky.social");
    expect(out.text).toContain("Hello Bluesky");
    expect(out.language).toBe("en");
    expect(out.hashtags).toContain("atproto");
    expect(out.like_count).toBe(42);
    expect(out.web_url).toBe("https://bsky.app/profile/alice.bsky.social/post/3kabcdef");
  });

  it("marks replies with reply_parent_uri", () => {
    const out = transformPost(POST_REPLY);
    expect(out.is_reply).toBe(true);
    expect(out.reply_parent_uri).toBe(POST_PLAIN.uri);
  });

  it("extracts embed_images and sets has_media", () => {
    const out = transformPost(POST_WITH_IMAGE);
    expect(out.has_media).toBe(true);
    expect(out.embed_images?.[0]?.url).toContain("cdn.bsky.app");
    expect(out.embed_images?.[0]?.alt).toContain("orange sky");
  });

  it("extracts embed_external_url + title", () => {
    const out = transformPost(POST_WITH_LINK);
    expect(out.embed_external_url).toContain("atproto.com");
    expect(out.embed_external_title).toContain("HTTP API");
  });

  it("extracts mentions facet", () => {
    const out = transformPost(POST_WITH_MENTION);
    expect(out.mentions).toContain("did:plc:abc123");
  });
});

describe("transformProfile", () => {
  it("converts profile response to ProfileOutput", () => {
    const out = transformProfile(PROFILE_ALICE);
    expect(out.handle).toBe("alice.bsky.social");
    expect(out.display_name).toBe("Alice");
    expect(out.followers_count).toBe(1200);
    expect(out.web_url).toBe("https://bsky.app/profile/alice.bsky.social");
  });
});
