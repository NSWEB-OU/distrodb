import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  // Recreates the type because Postgres can't use a value from ALTER TYPE ... ADD
  // VALUE in the same transaction, and the UPDATE below needs it.
  await db.execute(sql`
   ALTER TABLE "distros" ALTER COLUMN "version_source_provider" SET DATA TYPE text;
  DROP TYPE "public"."enum_distros_version_source_provider";
  CREATE TYPE "public"."enum_distros_version_source_provider" AS ENUM('endoflife', 'archlinux', 'cachyos', 'github');
  ALTER TABLE "distros" ALTER COLUMN "version_source_provider" SET DATA TYPE "public"."enum_distros_version_source_provider" USING "version_source_provider"::"public"."enum_distros_version_source_provider";`)

  // Plain SQL keeps updated_at, see add_version_checks. A source that was already
  // set in the CMS stays.
  await db.execute(sql`
   UPDATE "distros" SET "version_source_provider" = 'cachyos'
    WHERE "slug" = 'cachyos' AND "version_source_provider" IS NULL;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   UPDATE "distros" SET "version_source_provider" = NULL WHERE "version_source_provider" = 'cachyos';
  ALTER TABLE "distros" ALTER COLUMN "version_source_provider" SET DATA TYPE text;
  DROP TYPE "public"."enum_distros_version_source_provider";
  CREATE TYPE "public"."enum_distros_version_source_provider" AS ENUM('endoflife', 'archlinux', 'github');
  ALTER TABLE "distros" ALTER COLUMN "version_source_provider" SET DATA TYPE "public"."enum_distros_version_source_provider" USING "version_source_provider"::"public"."enum_distros_version_source_provider";`)
}
