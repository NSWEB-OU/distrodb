import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'
import { DEFAULT_VERSION_SOURCES } from '../version-check/default-sources'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_distros_version_source_provider" AS ENUM('endoflife', 'archlinux', 'github');
  CREATE TYPE "public"."enum_distros_version_source_track" AS ENUM('latest', 'lts');
  CREATE TYPE "public"."enum_version_checks_status" AS ENUM('pending', 'error', 'rejected', 'accepted', 'up-to-date');
  CREATE TABLE "version_checks" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"status" "enum_version_checks_status" DEFAULT 'pending' NOT NULL,
  	"checked_at" timestamp(3) with time zone NOT NULL,
  	"name" varchar NOT NULL,
  	"distro_id" integer NOT NULL,
  	"current_version" varchar,
  	"found_version" varchar,
  	"found_release_date" varchar,
  	"source_url" varchar,
  	"error" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "distros" ADD COLUMN "version_source_provider" "enum_distros_version_source_provider";
  ALTER TABLE "distros" ADD COLUMN "version_source_product" varchar;
  ALTER TABLE "distros" ADD COLUMN "version_source_track" "enum_distros_version_source_track" DEFAULT 'latest';
  ALTER TABLE "distros" ADD COLUMN "version_source_pattern" varchar;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "version_checks_id" integer;
  ALTER TABLE "version_checks" ADD CONSTRAINT "version_checks_distro_id_distros_id_fk" FOREIGN KEY ("distro_id") REFERENCES "public"."distros"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "version_checks_distro_idx" ON "version_checks" USING btree ("distro_id");
  CREATE INDEX "version_checks_updated_at_idx" ON "version_checks" USING btree ("updated_at");
  CREATE INDEX "version_checks_created_at_idx" ON "version_checks" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_version_checks_fk" FOREIGN KEY ("version_checks_id") REFERENCES "public"."version_checks"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_version_checks_id_idx" ON "payload_locked_documents_rels" USING btree ("version_checks_id");`)

  // Plain SQL rather than payload.update(), which would bump updated_at - the
  // "last changed" date shown on the site - without any visible change.
  for (const [slug, source] of Object.entries(DEFAULT_VERSION_SOURCES)) {
    // Not in the enum created above: add_cachyos_version_source sets it.
    if (source.provider === 'cachyos') continue
    await db.execute(sql`
      UPDATE "distros" SET
        "version_source_provider" = ${source.provider},
        "version_source_product" = ${source.product ?? null},
        "version_source_track" = ${source.track ?? 'latest'},
        "version_source_pattern" = ${source.pattern ?? null}
      WHERE "slug" = ${slug};`)
  }
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  // The constraint goes first: DROP TABLE ... CASCADE would already remove it.
  await db.execute(sql`
   ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_version_checks_fk";
  ALTER TABLE "version_checks" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "version_checks" CASCADE;
  
  DROP INDEX "payload_locked_documents_rels_version_checks_id_idx";
  ALTER TABLE "distros" DROP COLUMN "version_source_provider";
  ALTER TABLE "distros" DROP COLUMN "version_source_product";
  ALTER TABLE "distros" DROP COLUMN "version_source_track";
  ALTER TABLE "distros" DROP COLUMN "version_source_pattern";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "version_checks_id";
  DROP TYPE "public"."enum_distros_version_source_provider";
  DROP TYPE "public"."enum_distros_version_source_track";
  DROP TYPE "public"."enum_version_checks_status";`)
}
