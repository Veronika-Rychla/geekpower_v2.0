"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/app/database";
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

export async function createBlogPost(
  input: BlogPostInput,
): Promise<{ error: string } | { success: true; guid: string }> {
  const teacher = await requireTeacher();
  const parsed = parseForForm(blogPostSchema(await errorMessages()), input);
  if ("error" in parsed) return parsed;
  const { title, summary, message, type, isDraft } = parsed.data;

  const [row] = await sql`
    INSERT INTO blog_posts (title, summary, message, type, is_draft, read_time, author_guid, organization_guid)
    VALUES (${title}, ${summary}, ${message}, ${type}, ${isDraft}, ${estimateReadTime(message)}, ${teacher.guid},
            ${teacher.organizationGuid})
    RETURNING guid
  `;

  revalidatePath("/dashboard");
  revalidatePath("/blog", "layout");
  revalidateTag(BLOG_POSTS_CACHE_TAG, "max");
  return { success: true, guid: row.guid as string };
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

  const updated = await sql`
    UPDATE blog_posts
    SET title = ${title}, summary = ${summary}, message = ${message}, type = ${type},
        is_draft = ${isDraft}, read_time = ${estimateReadTime(message)}, updated_at = now()
    WHERE guid = ${guid} AND organization_guid = ${teacher.organizationGuid}
    RETURNING guid
  `;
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

  await sql`
    DELETE FROM blog_posts
    WHERE guid = ${guid} AND organization_guid = ${teacher.organizationGuid}
  `;

  revalidatePath("/dashboard");
  revalidatePath("/blog", "layout");
  revalidateTag(BLOG_POSTS_CACHE_TAG, "max");
  if (redirectToBlog === true) {
    redirect("/blog");
  }
  return { success: true };
}
