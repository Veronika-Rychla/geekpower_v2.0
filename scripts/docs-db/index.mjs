/**
 * Writes docs/database.md: one Mermaid ER diagram per area, read from the database in
 * DATABASE_URL. Read-only: it runs catalog queries and changes nothing.
 *
 *   npm run docs:db
 */
import { writeFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";

import { GROUPS } from "./groups.mjs";
import { readSchema } from "./read-schema.mjs";
import { renderDiagram, renderDoc } from "./render.mjs";

const OUTPUT = "docs/database.md";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set (put it in .env.local).");
  process.exit(1);
}

const tables = await readSchema(neon(process.env.DATABASE_URL));
const byName = new Map(tables.map((t) => [t.name, t]));

const sections = GROUPS.map(({ title, docs, tables: names }) => {
  const missing = names.filter((name) => !byName.has(name));
  if (missing.length) {
    console.warn(`Not in the database, skipped: ${missing.join(", ")}`);
  }
  const groupTables = names
    .filter((n) => byName.has(n))
    .map((n) => byName.get(n));
  return { title, docs, diagram: renderDiagram(groupTables) };
});

const grouped = new Set(GROUPS.flatMap((g) => g.tables));
const other = tables.filter((t) => !grouped.has(t.name));
if (other.length) {
  console.warn(
    `Not in any group (add them to scripts/docs-db/groups.mjs): ${other.map((t) => t.name).join(", ")}`,
  );
  sections.push({
    title: "Other tables",
    docs: [],
    diagram: renderDiagram(other),
  });
}

const generatedOn = new Date().toISOString().slice(0, 10);
await writeFile(OUTPUT, renderDoc(sections, generatedOn));
console.log(`Wrote ${OUTPUT}: ${tables.length} tables.`);
