export const BLOG_POST_TYPES = [
  "Vocabulary",
  "Meetings",
  "Career",
  "Study skills",
  "Opinion",
] as const;

export type BlogPostType = (typeof BLOG_POST_TYPES)[number];

// public.blog_posts
export interface BlogPost {
  guid: string;
  organization_guid: string; // FK organizations ON DELETE RESTRICT
  title: string;
  summary: string;
  message: string;
  type: BlogPostType[];
  is_draft: boolean;
  read_time: number; // minutes
  author_guid: string;
  created_at: Date; // timestamptz
  updated_at: Date | null; // timestamptz
}

export interface BlogMessage {
  guid: string;
  title: string;
  summary: string;
  message: string;
  type: BlogPostType[];
  isDraft: boolean;
  readTime: number; // minutes
  authorName: string;
  createdAt: string; // timestamptz
  updatedAt: string | null; // timestamptz
}
