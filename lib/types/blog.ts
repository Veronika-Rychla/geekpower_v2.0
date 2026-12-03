export const BLOG_POST_TYPES = [
  "Vocabulary",
  "Meetings",
  "Career",
  "Study skills",
  "Opinion",
] as const;

export type BlogPostType = (typeof BLOG_POST_TYPES)[number];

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
