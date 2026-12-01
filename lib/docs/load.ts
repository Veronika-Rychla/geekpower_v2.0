import "server-only";

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import matter from "gray-matter";
import { z } from "zod";

import type { Doc } from "./types";

/** The repo's docs/ folder; next.config.ts traces it into the server bundle. */
const DOCS_DIR = path.join(process.cwd(), "docs");

const frontmatterSchema = z.object({
  title: z.string(),
  summary: z.string(),
  related: z.array(z.string()).default([]),
  code: z.array(z.string()).default([]),
});

async function readDoc(file: string): Promise<Doc> {
  const raw = await readFile(path.join(DOCS_DIR, file), "utf8");
  const { data, content } = matter(raw);
  const slug = file.slice(0, -".md".length);
  const parsed = frontmatterSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(`docs/${file}: invalid frontmatter`);
  }
  return { slug, ...parsed.data, content };
}

/** Every doc in docs/, the overview first, then by title. Read once per request. */
export const getDocs = cache(async (): Promise<Doc[]> => {
  const files = (await readdir(DOCS_DIR)).filter((f) => f.endsWith(".md"));
  const docs = await Promise.all(files.map(readDoc));
  return docs.sort((a, b) => {
    if (a.slug === "index") return -1;
    if (b.slug === "index") return 1;
    return a.title.localeCompare(b.title);
  });
});

/** One doc by slug, or null. Only listed files match, so a slug can't reach outside docs/. */
export async function getDoc(slug: string): Promise<Doc | null> {
  return (await getDocs()).find((doc) => doc.slug === slug) ?? null;
}
