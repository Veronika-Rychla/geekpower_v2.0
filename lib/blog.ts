import { unstable_cache } from "next/cache";
import { and, desc, eq, inArray, type SQL } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/app/database";
import { blogPosts, users } from "@/lib/db/schema";
import { fullName, mainOrganizationGuid } from "@/lib/db/queries";
import { toIso, toIsoOrNull } from "@/lib/dates";
import type { BlogMessage, BlogPostType } from "@/lib/types";

const BLOG_POSTS_LIMIT = 100;

/**
 * An org's posts, or `null` for the main org's (the public website's blog): the
 * same fallback when a signed-out visitor opens /blog.
 */
type BlogOrg = string | null;

/** The org's posts (drafts only when `includeDrafts`) matching `where`, newest first, with the author's current name. */
async function selectBlogPosts(
  organizationGuid: BlogOrg,
  includeDrafts: boolean,
  where?: SQL,
): Promise<BlogMessage[]> {
  const rows = await db
    .select({
      post: blogPosts,
      firstName: users.firstName,
      lastName: users.lastName,
    })
    .from(blogPosts)
    .innerJoin(users, eq(users.guid, blogPosts.authorGuid))
    .where(
      and(
        organizationGuid
          ? eq(blogPosts.organizationGuid, organizationGuid)
          : inArray(blogPosts.organizationGuid, mainOrganizationGuid()),
        includeDrafts ? undefined : eq(blogPosts.isDraft, false),
        where,
      ),
    )
    .orderBy(desc(blogPosts.createdAt))
    .limit(BLOG_POSTS_LIMIT);

  return rows.map(({ post, ...author }) => ({
    guid: post.guid,
    title: post.title,
    summary: post.summary,
    message: post.message,
    type: post.type as BlogPostType[],
    isDraft: post.isDraft,
    readTime: post.readTime,
    authorName: fullName(author),
    createdAt: toIso(post.createdAt),
    updatedAt: toIsoOrNull(post.updatedAt),
  }));
}

/** Newest first, with the author's current name joined from users. Drafts only when `includeDrafts`. */
export async function getBlogPosts({
  includeDrafts,
  organizationGuid,
}: {
  includeDrafts: boolean;
  organizationGuid: BlogOrg;
}): Promise<BlogMessage[]> {
  return selectBlogPosts(organizationGuid, includeDrafts);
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

  const [post] = await selectBlogPosts(
    organizationGuid,
    includeDrafts,
    eq(blogPosts.guid, guid),
  );
  return post ?? null;
}
