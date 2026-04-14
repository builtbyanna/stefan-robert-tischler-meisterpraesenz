// Setup script: runs SQL migrations + seeds admin user
// Usage: node --env-file=.env.local scripts/run-setup.mjs

import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));

const DATABASE_URL = process.env.DATABASE_URL;
const TENANT_ID = process.env.TENANT_ID || "stefan-robert-tischler";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "robert.stefan@aon.at";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Start123PWD!";
const ADMIN_NAME = process.env.ADMIN_NAME || "Robert Stefan";

if (!DATABASE_URL) {
  console.error("❌  DATABASE_URL fehlt in .env.local");
  process.exit(1);
}

// Use Pool (supports raw SQL strings) with ws for Node.js
const { Pool, neonConfig } = await import("@neondatabase/serverless");
const { default: ws } = await import("ws");
neonConfig.webSocketConstructor = ws;

const pool = new Pool({ connectionString: DATABASE_URL });

async function hashPassword(password) {
  const bcrypt = await import("bcryptjs");
  return bcrypt.default.hash(password, 12);
}

async function runSQL(label, filePath) {
  console.log(`\n📄  ${label}...`);
  const content = readFileSync(filePath, "utf8");

  // Split on semicolons, but respect dollar-quoted blocks ($$...$$)
  const statements = [];
  let current = "";
  let inDollarQuote = false;
  const lines = content.split("\n");
  for (const line of lines) {
    // Count $$ occurrences in line to toggle dollar-quote state
    const ddCount = (line.match(/\$\$/g) || []).length;
    if (ddCount % 2 !== 0) inDollarQuote = !inDollarQuote;
    current += line + "\n";
    if (!inDollarQuote && line.trimEnd().endsWith(";")) {
      const clean = current.replace(/--[^\n]*/g, "").trim().replace(/;$/, "").trim();
      if (clean) statements.push(current.trim());
      current = "";
    }
  }
  if (current.replace(/--[^\n]*/g, "").trim()) {
    statements.push(current.trim());
  }

  let ok = 0;
  let skipped = 0;
  for (const stmt of statements) {
    const clean = stmt.replace(/--[^\n]*/g, "").trim();
    if (!clean) { skipped++; continue; }
    try {
      await pool.query(clean);
      ok++;
    } catch (err) {
      if (
        err.message?.includes("already exists") ||
        err.code === "42P07" ||
        err.code === "42710"
      ) {
        skipped++;
      } else {
        console.warn(`  ⚠️  Stmt skipped: ${err.message?.split("\n")[0]}`);
        skipped++;
      }
    }
  }
  console.log(`  ✅  ${ok} statements OK, ${skipped} skipped`);
}

async function main() {
  console.log("🚀  RST Tischlerei – Datenbank Setup");
  console.log(`   Tenant:  ${TENANT_ID}`);
  console.log(`   Admin:   ${ADMIN_EMAIL}`);
  console.log("");

  // 1. Base schema
  await runSQL("Schema erstellen (setup-db.sql)", join(__dirname, "setup-db.sql"));

  // 2. Extended lead fields migration
  await runSQL("Erweiterte Felder (add-lead-fields.sql)", join(__dirname, "add-lead-fields.sql"));

  // 3. Seed admin user
  console.log("\n👤  Admin-User anlegen...");
  try {
    const passwordHash = await hashPassword(ADMIN_PASSWORD);

    const existing = await pool.query(
      "SELECT id FROM users WHERE email = $1 AND tenant_id = $2",
      [ADMIN_EMAIL, TENANT_ID]
    );
    if (existing.rows.length > 0) {
      console.log("  ℹ️  Admin-User existiert bereits – übersprungen");
    } else {
      await pool.query(
        "INSERT INTO users (tenant_id, email, password_hash, name, role) VALUES ($1, $2, $3, $4, 'admin')",
        [TENANT_ID, ADMIN_EMAIL, passwordHash, ADMIN_NAME]
      );
      console.log(`  ✅  User angelegt: ${ADMIN_EMAIL}`);
    }
  } catch (err) {
    console.error(`  ❌  User-Fehler: ${err.message}`);
  }

  // 4. Seed tenant_settings
  console.log("\n⚙️   Tenant-Settings anlegen...");
  try {
    const existing = await pool.query(
      "SELECT tenant_id FROM tenant_settings WHERE tenant_id = $1",
      [TENANT_ID]
    );
    if (existing.rows.length > 0) {
      console.log("  ℹ️  Tenant-Settings existieren bereits – übersprungen");
    } else {
      await pool.query(
        "INSERT INTO tenant_settings (tenant_id, company_name, package) VALUES ($1, $2, 'starter')",
        [TENANT_ID, "RST - Robert Stefan Tischlerei"]
      );
      console.log(`  ✅  Tenant-Settings angelegt`);
    }
  } catch (err) {
    console.error(`  ❌  Settings-Fehler: ${err.message}`);
  }

  await pool.end();

  console.log("\n✨  Setup abgeschlossen!");
  console.log("\n📋  Dashboard-Login:");
  console.log(`   URL:       http://localhost:3001/login`);
  console.log(`   E-Mail:    ${ADMIN_EMAIL}`);
  console.log(`   Passwort:  ${ADMIN_PASSWORD}`);
  console.log("\n⚠️   Bitte Passwort nach erstem Login ändern!");
}

main().catch((err) => {
  console.error("❌  Setup fehlgeschlagen:", err.message);
  pool.end();
  process.exit(1);
});
