import { EVERYWHERE } from "./groups.mjs";

/** A Mermaid-safe entity id: `content.lessons` becomes `content_lessons`. */
const entityId = (name) => name.replace(/\./g, "_");

function entity(table) {
  const id = entityId(table.name);
  const label = id === table.name ? id : `${id}["${table.name}"]`;
  const attributes = table.columns.map((col) => {
    const keys = [...col.keys].join(",");
    const note = col.nullable ? ' "nullable"' : "";
    return `    ${col.type} ${col.name}${keys ? ` ${keys}` : ""}${note}`;
  });
  return [`  ${label} {`, ...attributes, "  }"];
}

function relationship(table, fk) {
  const nullable = fk.columns.some(
    (name) => table.columns.find((c) => c.name === name)?.nullable,
  );
  // child }o--|| parent: many rows point at one; o| when the link is optional
  const parentEnd = nullable ? "o|" : "||";
  return `  ${entityId(table.name)} }o--${parentEnd} ${entityId(fk.references)} : "${fk.columns.join(", ")}"`;
}

/** One erDiagram: the group's tables with their columns, plus the tables they point at. */
export function renderDiagram(groupTables) {
  const inGroup = new Set(groupTables.map((t) => t.name));
  const lines = ["```mermaid", "erDiagram"];
  const outside = new Set();

  for (const table of groupTables) {
    lines.push(...entity(table));
  }
  for (const table of groupTables) {
    for (const fk of table.foreignKeys) {
      if (fk.references === EVERYWHERE && !inGroup.has(EVERYWHERE)) continue;
      if (!inGroup.has(fk.references)) outside.add(fk.references);
      lines.push(relationship(table, fk));
    }
  }
  for (const name of outside) {
    const id = entityId(name);
    if (id !== name) lines.push(`  ${id}["${name}"]`);
  }
  lines.push("```");
  return lines.join("\n");
}

const FRONTMATTER = `---
title: Database schema
summary: Diagrams of every table, column and foreign key, generated from the Neon database.
related: [data-layer, organizations, courses-and-lessons, extras]
code: [scripts/docs-db/, db/, lib/db/schema/]
---`;

/** The whole docs/database.md. */
export function renderDoc(sections, generatedOn) {
  const body = sections.map(({ title, docs, diagram }) => {
    const links = docs.map((d) => `[${d}](${d}.md)`).join(", ");
    return `## ${title}\n\n${links ? `See ${links}.\n\n` : ""}${diagram}`;
  });
  return `${FRONTMATTER}

# Database schema

Generated from the Neon database on ${generatedOn} by \`npm run docs:db\` (\`scripts/docs-db/\`). Don't edit it by hand: run it again after changing the schema.

Each diagram shows one area's tables with their columns (PK primary key, FK foreign key, UK unique), plus the tables they point at. \`}o--||\` means many rows point at one; \`o|\` means the link may be empty. Almost every table also points at \`organizations\`; those links are drawn only in the first diagram (see [data-layer](data-layer.md) and [organizations](organizations.md)).

${body.join("\n\n")}
`;
}
