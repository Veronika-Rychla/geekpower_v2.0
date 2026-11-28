import type { BlogPostType } from "@/lib/types";

export interface BlogPostFields {
  title: string;
  summary: string;
  message: string;
  type: BlogPostType[];
  isDraft: boolean;
}

export interface BlogPostEditorProps {
  /** When set, the editor updates this post; otherwise it creates a new one. */
  guid?: string;
  defaultValues?: BlogPostFields;
}
