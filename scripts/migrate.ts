/* Applies SQL migrations from db/migrations. Run as a separate step: npm run db:migrate */
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { getDb, getPool } from "@/lib/db";

migrate(getDb(), { migrationsFolder: "./db/migrations" })
  .then(() => console.log("Migrations applied."))
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => getPool().end());
