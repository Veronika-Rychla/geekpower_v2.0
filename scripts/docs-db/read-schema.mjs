/**
 * Reads the structure of the app's schemas from Postgres: tables, columns, and their
 * primary key, unique and foreign key constraints. Only catalog queries, no row data.
 */

export const SCHEMAS = ["public", "content", "progress"];

/** "content.lessons", or just "users" for the public schema. */
export function tableName(schema, table) {
  return schema === "public" ? table : `${schema}.${table}`;
}

export async function readSchema(sql) {
  const [columns, constraints] = await Promise.all([
    sql`
      SELECT c.table_schema, c.table_name, c.column_name, c.udt_name, c.is_nullable
      FROM information_schema.columns c
      JOIN information_schema.tables t
        ON t.table_schema = c.table_schema AND t.table_name = c.table_name
      WHERE c.table_schema = ANY(${SCHEMAS}) AND t.table_type = 'BASE TABLE'
      ORDER BY c.table_schema, c.table_name, c.ordinal_position
    `,
    sql`
      SELECT con.contype, ns.nspname AS schema, cl.relname AS table,
        array_agg(att.attname::text ORDER BY k.ord) AS columns,
        fns.nspname AS ref_schema, fcl.relname AS ref_table
      FROM pg_constraint con
      JOIN pg_class cl ON cl.oid = con.conrelid
      JOIN pg_namespace ns ON ns.oid = cl.relnamespace
      CROSS JOIN LATERAL unnest(con.conkey) WITH ORDINALITY AS k(attnum, ord)
      JOIN pg_attribute att ON att.attrelid = con.conrelid AND att.attnum = k.attnum
      LEFT JOIN pg_class fcl ON fcl.oid = con.confrelid
      LEFT JOIN pg_namespace fns ON fns.oid = fcl.relnamespace
      WHERE con.contype IN ('p', 'u', 'f') AND ns.nspname = ANY(${SCHEMAS})
      GROUP BY con.oid, con.contype, ns.nspname, cl.relname, fns.nspname, fcl.relname
      ORDER BY cl.relname, con.contype
    `,
  ]);

  const tables = new Map();
  for (const col of columns) {
    const name = tableName(col.table_schema, col.table_name);
    if (!tables.has(name))
      tables.set(name, { name, columns: [], foreignKeys: [] });
    tables.get(name).columns.push({
      name: col.column_name,
      type: col.udt_name,
      nullable: col.is_nullable === "YES",
      keys: new Set(),
    });
  }

  for (const con of constraints) {
    const table = tables.get(tableName(con.schema, con.table));
    if (!table) continue;
    const key = { p: "PK", u: "UK", f: "FK" }[con.contype];
    for (const colName of con.columns) {
      table.columns.find((c) => c.name === colName)?.keys.add(key);
    }
    if (con.contype === "f") {
      table.foreignKeys.push({
        columns: con.columns,
        references: tableName(con.ref_schema, con.ref_table),
      });
    }
  }

  return [...tables.values()];
}
