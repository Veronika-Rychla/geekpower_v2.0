/** One Markdown file in docs/, with its frontmatter. */
export interface Doc {
  /** The file name without `.md`; `index` is the overview. */
  slug: string;
  title: string;
  summary: string;
  /** Slugs of related docs. */
  related: string[];
  /** Repo paths the doc describes. */
  code: string[];
  /** The Markdown body, without the frontmatter. */
  content: string;
}
