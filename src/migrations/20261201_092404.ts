import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "training_bookings" (
    "id" serial PRIMARY KEY NOT NULL,
    "workshop_id" integer NOT NULL,
    "name" varchar NOT NULL,
    "email" varchar NOT NULL,
    "participants" numeric NOT NULL,
    "session_date" timestamp(3) with time zone NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "training_bookings_id" integer;
  ALTER TABLE "training_bookings" ADD CONSTRAINT "training_bookings_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "training_bookings_workshop_idx" ON "training_bookings" USING btree ("workshop_id");
  CREATE INDEX "training_bookings_updated_at_idx" ON "training_bookings" USING btree ("updated_at");
  CREATE INDEX "training_bookings_created_at_idx" ON "training_bookings" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_training_bookings_fk" FOREIGN KEY ("training_bookings_id") REFERENCES "public"."training_bookings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_training_bookings_id_idx" ON "payload_locked_documents_rels" USING btree ("training_bookings_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "training_bookings" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "training_bookings" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_training_bookings_fk";

  DROP INDEX "payload_locked_documents_rels_training_bookings_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "training_bookings_id";`)
}
