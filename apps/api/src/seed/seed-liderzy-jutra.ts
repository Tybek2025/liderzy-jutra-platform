import { SUPPORTED_LANGUAGES, SYSTEM_ROLE_SLUGS, requireDefined } from "@repo/shared";
import * as dotenv from "dotenv";
import { and, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import {
  categories,
  courses,
  permissionRoles,
  permissionUserRoles,
  tenants,
  users,
} from "../storage/schema";

import { LIDERZY_JUTRA_CATEGORIES, liderzyJutraCourses } from "./liderzy-jutra-courses";
import {
  createNiceCourses,
  ensureSeedCategories,
  refreshSeedSearchDocuments,
} from "./seed-helpers";

import type { DatabasePg } from "../common";

dotenv.config({ path: "./.env" });

if (!("DATABASE_URL" in process.env) && !("MIGRATOR_DATABASE_URL" in process.env)) {
  throw new Error("MIGRATOR_DATABASE_URL or DATABASE_URL not found on .env");
}

const connectionString = requireDefined(
  process.env.MIGRATOR_DATABASE_URL || process.env.DATABASE_URL,
  "MIGRATOR_DATABASE_URL or DATABASE_URL is required",
);

const sqlConnect = postgres(connectionString);
const db = drizzle(sqlConnect) as DatabasePg;

/**
 * Idempotent seeder for Liderzy Jutra courses & categories.
 * Safe to run on an existing database: only inserts categories and courses that do not yet exist.
 */
export async function seedLiderzyJutraCourses() {
  try {
    const allTenants = await db.select().from(tenants);

    if (allTenants.length === 0) {
      throw new Error(
        "No tenants found in database. Run `pnpm db:seed` or `pnpm db:seed-prod` first.",
      );
    }

    for (const tenant of allTenants) {
      // Remove legacy "Program Ambasadorski" course and "Wyciskarka Potencjału" category if present
      const deletedCourses = await db
        .delete(courses)
        .where(
          and(
            eq(courses.tenantId, tenant.id),
            sql`(
              LOWER(COALESCE(${courses.title}->>${courses.baseLanguage}, ${courses.title}->>'pl', ${courses.title}->>'en', '')) = 'program ambasadorski'
              OR LOWER(COALESCE(${courses.title}->>'pl', '')) LIKE '%wyciskarka%'
            )`,
          ),
        )
        .returning({ id: courses.id });

      const deletedCategories = await db
        .delete(categories)
        .where(
          and(
            eq(categories.tenantId, tenant.id),
            sql`LOWER(COALESCE(${categories.title}->>${categories.baseLanguage}, ${categories.title}->>'pl', ${categories.title}->>'en', '')) LIKE '%wyciskarka%'`,
          ),
        )
        .returning({ id: categories.id });

      if (deletedCourses.length || deletedCategories.length) {
        console.log(
          `Tenant ${tenant.host}: removed ${deletedCourses.length} Wyciskarka/Ambasadorski course(s) and ${deletedCategories.length} category(ies).`,
        );
      }

      const ensuredCategories = Array.from(
        new Set([...LIDERZY_JUTRA_CATEGORIES, "Rozwój osobisty i mindset"]),
      );
      await ensureSeedCategories(db, ensuredCategories, tenant.id, SUPPORTED_LANGUAGES.PL);

      // Prefer a content creator or admin as course author
      const authorRows = await db
        .select({ id: users.id, roleSlug: permissionRoles.slug })
        .from(users)
        .innerJoin(permissionUserRoles, eq(permissionUserRoles.userId, users.id))
        .innerJoin(permissionRoles, eq(permissionRoles.id, permissionUserRoles.roleId))
        .where(
          and(
            eq(users.tenantId, tenant.id),
            sql`${permissionRoles.slug} IN (${SYSTEM_ROLE_SLUGS.CONTENT_CREATOR}, ${SYSTEM_ROLE_SLUGS.ADMIN})`,
          ),
        );

      const preferredAuthors = [
        ...authorRows
          .filter((r) => r.roleSlug === SYSTEM_ROLE_SLUGS.CONTENT_CREATOR)
          .map((r) => r.id),
        ...authorRows.filter((r) => r.roleSlug === SYSTEM_ROLE_SLUGS.ADMIN).map((r) => r.id),
      ];

      if (preferredAuthors.length === 0) {
        const [anyUser] = await db
          .select({ id: users.id })
          .from(users)
          .where(eq(users.tenantId, tenant.id))
          .limit(1);

        if (!anyUser) {
          console.warn(`Skipping tenant ${tenant.host}: no users found to own courses.`);
          continue;
        }
        preferredAuthors.push(anyUser.id);
      }

      const existingCourses = await db
        .select({
          id: courses.id,
          title: sql<string>`COALESCE(${courses.title}->>${courses.baseLanguage}, ${courses.title}->>'pl', ${courses.title}->>'en')`,
          thumbnailS3Key: courses.thumbnailS3Key,
        })
        .from(courses)
        .where(eq(courses.tenantId, tenant.id));

      // Idempotently upgrade Founder Starter cover to the local Nano Banana illustration.
      const founderStarterCover = "/course-covers/founders-starter.jpg";
      const updatedFounderStarter = await db
        .update(courses)
        .set({
          thumbnailS3Key: founderStarterCover,
          thumbnailPositionY: 50,
        })
        .where(
          and(
            eq(courses.tenantId, tenant.id),
            sql`(
              EXISTS (
                SELECT 1
                FROM course_slugs cs
                WHERE cs.course_short_id = ${courses.shortId}
                  AND cs.slug = 'founder-starter'
              )
              OR LOWER(COALESCE(${courses.title}->>${courses.baseLanguage}, ${courses.title}->>'pl', ${courses.title}->>'en', '')) IN ('founder starter', 'founders starter')
            )`,
            sql`${courses.thumbnailS3Key} IS DISTINCT FROM ${founderStarterCover}`,
          ),
        )
        .returning({ id: courses.id });

      if (updatedFounderStarter.length > 0) {
        console.log(
          `Tenant ${tenant.host}: updated Founder Starter cover -> ${founderStarterCover} (${updatedFounderStarter.length} row(s)).`,
        );
      }

      // Backfill cover thumbnails for existing seeded courses that don't have one yet
      for (const courseData of liderzyJutraCourses) {
        if (!courseData.thumbnailS3Key) continue;
        const existing = existingCourses.find((c) => c.title === courseData.title);
        if (existing && !existing.thumbnailS3Key) {
          await db
            .update(courses)
            .set({
              thumbnailS3Key: courseData.thumbnailS3Key,
              thumbnailPositionY: courseData.thumbnailPositionY ?? 50,
            })
            .where(eq(courses.id, existing.id));
          console.log(
            `Tenant ${tenant.host}: backfilled thumbnail for "${courseData.title}" -> ${courseData.thumbnailS3Key}.`,
          );
        }
      }

      const existingTitles = new Set(existingCourses.map((c) => c.title));
      const coursesToCreate = liderzyJutraCourses.filter((c) => !existingTitles.has(c.title));

      if (coursesToCreate.length === 0) {
        console.log(`Tenant ${tenant.host}: all Liderzy Jutra courses already exist.`);
        continue;
      }

      await createNiceCourses(preferredAuthors, db, coursesToCreate, tenant.id);
      await refreshSeedSearchDocuments(db, tenant.id);
      console.log(
        `Tenant ${tenant.host}: seeded ${coursesToCreate.length} Liderzy Jutra courses (${coursesToCreate.map((c) => c.title).join(", ")}).`,
      );
    }
  } finally {
    await sqlConnect.end();
  }
}

if (require.main === module) {
  seedLiderzyJutraCourses()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("Seeding Liderzy Jutra courses failed:", error);
      process.exit(1);
    });
}
