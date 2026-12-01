import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_bookings_duration" AS ENUM('60', '90');
  ALTER TABLE "bookings" ADD COLUMN "duration" "enum_bookings_duration" DEFAULT '60' NOT NULL;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "bookings" DROP COLUMN "duration";
  DROP TYPE "public"."enum_bookings_duration";`)
}
