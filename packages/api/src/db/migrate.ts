import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { createDb } from "@/lib/db";
import { createEnv } from "@/lib/env";

const env = createEnv();

migrate(createDb(env.DATABASE_URL), {
  migrationsFolder: env.MIGRATIONS_DIRECTORY,
});

console.log("migrations applied");
