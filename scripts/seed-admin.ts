/**
 * Seed script: Creates the first admin user and tenant settings.
 * Run once per installation after setup-db.sql has been executed.
 *
 * Usage: TENANT_ID=my-tenant pnpm tsx scripts/seed-admin.ts
 */
import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";

const sql = neon(process.env.DATABASE_URL!);

const TENANT_ID = process.env.TENANT_ID ?? "demo-tenant";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? "admin@meisterpreasenz.de";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "ChangeMeNow123!";
const ADMIN_NAME = process.env.ADMIN_NAME ?? "Administrator";

async function main() {
  console.log(`[seed] Tenant: ${TENANT_ID}`);
  console.log(`[seed] Creating admin user: ${ADMIN_EMAIL}`);

  const hash = await bcrypt.hash(ADMIN_PASSWORD, 12);

  // Upsert user
  const users = await sql`
    INSERT INTO users (tenant_id, email, password_hash, name, role)
    VALUES (${TENANT_ID}, ${ADMIN_EMAIL}, ${hash}, ${ADMIN_NAME}, 'admin')
    ON CONFLICT (email) DO UPDATE SET
      password_hash = EXCLUDED.password_hash,
      name = EXCLUDED.name
    RETURNING id, email, role
  `;

  console.log("[seed] Admin user created:", users[0]);

  // Upsert tenant settings
  await sql`
    INSERT INTO tenant_settings (tenant_id, company_name, package)
    VALUES (${TENANT_ID}, 'Mein Handwerksbetrieb', 'starter')
    ON CONFLICT (tenant_id) DO NOTHING
  `;

  console.log("[seed] Tenant settings initialized.");
  console.log("[seed] Done!");
  console.log(`\n  Login: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}\n`);
}

main().catch((e) => {
  console.error("[seed] Error:", e);
  process.exit(1);
});
