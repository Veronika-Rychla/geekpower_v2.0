import { defineConfig } from "drizzle-kit";

// Only for `npm run db:pull`, which reads the schema from Neon into .drizzle-pull/ (gitignored)
// to compare with lib/db/schema/. Never run `drizzle-kit push` or `migrate`: the schema is
// changed by hand (db/*.sql), and Drizzle doesn't know the bookings' exclusion constraint.
process.loadEnvFile(".env.local");

export default defineConfig({
  dialect: "postgresql",
  out: "./.drizzle-pull",
  schemaFilter: ["public", "content", "progress"],
  dbCredentials: { url: process.env.DATABASE_URL! },
});
