import { unstable_cache } from "next/cache";
import { z } from "zod";

import { sql } from "@/app/database";
import { toIso, toIsoOrNull } from "@/lib/dates";
import type { BlogMessage, BlogPostType } from "@/lib/types";

const BLOG_POSTS_LIMIT = 100;

function toBlogMessage(row: Record<string, unknown>): BlogMessage {
  return {
    guid: row.guid as string,
    title: row.title as string,
    summary: row.summary as string,
    message: row.message as string,
    type: row.type as BlogPostType[],
    isDraft: row.is_draft as boolean,
    readTime: row.read_time as number,
    authorName: `${row.first_name} ${row.last_name}`.trim(),
    createdAt: toIso(row.created_at),
    updatedAt: toIsoOrNull(row.updated_at),
  };
}

/**
 * An org's posts, or `null` for the main org's (the public website's blog): the
 * same fallback when a signed-out visitor opens /blog.
 */
type BlogOrg = string | null;

/** Newest first, with the author's current name joined from users. Drafts only when `includeDrafts`. */
export async function getBlogPosts({
  includeDrafts,
  organizationGuid,
}: {
  includeDrafts: boolean;
  organizationGuid: BlogOrg;
}): Promise<BlogMessage[]> {
  const rows = await sql`
    SELECT b.guid, b.title, b.summary, b.message, b.type, b.is_draft, b.read_time,
           b.created_at, b.updated_at, u.first_name, u.last_name
    FROM blog_posts b
    JOIN users u ON u.guid = b.author_guid
    WHERE b.organization_guid = COALESCE(${organizationGuid}::uuid, (SELECT guid FROM organizations WHERE is_main))
      AND (${includeDrafts} OR NOT b.is_draft)
    ORDER BY b.created_at DESC
    LIMIT ${BLOG_POSTS_LIMIT}
  `;

  return rows.map(toBlogMessage);
}

export const BLOG_POSTS_CACHE_TAG = "blog-posts";

/**
 * The main org's published posts from Next's data cache, for the public API. Every API request reads this one
 * entry, so no query string or made-up guid can force a DB query. Blog actions invalidate the
 * tag, and the timed revalidate is a safety net.
 */
export const getCachedPublishedBlogPosts = unstable_cache(
  () => getBlogPosts({ includeDrafts: false, organizationGuid: null }),
  ["published-blog-posts"],
  { tags: [BLOG_POSTS_CACHE_TAG], revalidate: 300 },
);

/** One of the org's posts, or null if it doesn't exist there (or is a draft and `includeDrafts` is false). */
export async function getBlogPost(
  guid: string,
  {
    includeDrafts,
    organizationGuid,
  }: { includeDrafts: boolean; organizationGuid: BlogOrg },
): Promise<BlogMessage | null> {
  // The guid comes from the URL; a malformed one would make Postgres throw on the uuid cast
  if (!z.uuid().safeParse(guid).success) {
    return null;
  }

  const [row] = await sql`
    SELECT b.guid, b.title, b.summary, b.message, b.type, b.is_draft, b.read_time,
           b.created_at, b.updated_at, u.first_name, u.last_name
    FROM blog_posts b
    JOIN users u ON u.guid = b.author_guid
    WHERE b.guid = ${guid}
      AND b.organization_guid = COALESCE(${organizationGuid}::uuid, (SELECT guid FROM organizations WHERE is_main))
      AND (${includeDrafts} OR NOT b.is_draft)
  `;

  return row ? toBlogMessage(row) : null;
}
