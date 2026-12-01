import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "workshops" ALTER COLUMN "group_size" SET DEFAULT 4;`)
  // Keep existing records within the new field limit so editors can still update them.
  await db.execute(sql`
   UPDATE "workshops" SET "group_size" = 4 WHERE "group_size" > 4;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  // Saved group sizes stay capped on rollback; restoring larger groups would undo this limit.
  await db.execute(sql`
   ALTER TABLE "workshops" ALTER COLUMN "group_size" SET DEFAULT 6;`)
}
