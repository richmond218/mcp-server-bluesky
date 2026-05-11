import type { GetProfileResponse } from "../src/bluesky/types.js";

export const PROFILE_ALICE: GetProfileResponse = {
  did: "did:plc:abc123",
  handle: "alice.bsky.social",
  displayName: "Alice",
  description: "Bluesky user who likes AT Protocol.",
  avatar: "https://cdn.bsky.app/img/avatar/plain/did:plc:abc123/avatar.jpeg",
  followersCount: 1200,
  followsCount: 350,
  postsCount: 580,
  indexedAt: "2026-05-10T00:00:00.000Z",
};
