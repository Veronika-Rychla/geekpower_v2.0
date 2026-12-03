"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/app/database";
import { blogPosts } from "@/lib/db/schema";
import { requireTeacher } from "@/lib/guards";
import { BLOG_POSTS_CACHE_TAG } from "@/lib/blog";
import { estimateReadTime } from "@/components/blog/markdown/read-time";
import {
  guidSchema,
  errorMessages,
  parseOrThrow,
  parseForForm,
} from "@/lib/actions/input";
import { blogPostSchema, type BlogPostInput } from "@/lib/actions/blog-schema";

/** The post `guid`, if it's in the org. */
const inOrg = (guid: string, organizationGuid: string) =>
  and(
    eq(blogPosts.guid, guid),
    eq(blogPosts.organizationGuid, organizationGuid),
  );

export async function createBlogPost(
  input: BlogPostInput,
): Promise<{ error: string } | { success: true; guid: string }> {
  const teacher = await requireTeacher();
  const parsed = parseForForm(blogPostSchema(await errorMessages()), input);
  if ("error" in parsed) return parsed;
  const { title, summary, message, type, isDraft } = parsed.data;

  const [row] = await db
    .insert(blogPosts)
    .values({
      title,
      summary,
      message,
      type,
      isDraft,
      readTime: estimateReadTime(message),
      authorGuid: teacher.guid,
      organizationGuid: teacher.organizationGuid,
    })
    .returning({ guid: blogPosts.guid });

  revalidatePath("/dashboard");
  revalidatePath("/blog", "layout");
  revalidateTag(BLOG_POSTS_CACHE_TAG, "max");
  return { success: true, guid: row.guid };
}

export async function updateBlogPost(
  guidInput: string,
  input: BlogPostInput,
): Promise<{ error: string } | { success: true; guid: string }> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);
  const parsed = parseForForm(blogPostSchema(await errorMessages()), input);
  if ("error" in parsed) return parsed;
  const { title, summary, message, type, isDraft } = parsed.data;

  const updated = await db
    .update(blogPosts)
    .set({
      title,
      summary,
      message,
      type,
      isDraft,
      readTime: estimateReadTime(message),
      updatedAt: sql`now()`,
    })
    .where(inOrg(guid, teacher.organizationGuid))
    .returning({ guid: blogPosts.guid });
  if (updated.length === 0) {
    throw new Error("Not found");
  }

  revalidatePath("/dashboard");
  revalidatePath("/blog", "layout");
  revalidateTag(BLOG_POSTS_CACHE_TAG, "max");
  return { success: true, guid };
}

/** With `redirectToBlog`, navigates to /blog afterwards (used on the deleted post's own page). */
export async function deleteBlogPost(
  guidInput: string,
  redirectToBlog = false,
): Promise<{ success: true }> {
  const teacher = await requireTeacher();
  const guid = parseOrThrow(guidSchema, guidInput);

  await db.delete(blogPosts).where(inOrg(guid, teacher.organizationGuid));

  revalidatePath("/dashboard");
  revalidatePath("/blog", "layout");
  revalidateTag(BLOG_POSTS_CACHE_TAG, "max");
  if (redirectToBlog === true) {
    redirect("/blog");
  }
  return { success: true };
}
