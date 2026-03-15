import { hash } from "bcryptjs"
import { neon } from "@neondatabase/serverless"

async function seed() {
  const sql = neon(process.env.DATABASE_URL)
  const passwordHash = await hash("admin123", 12)

  // Check if admin exists
  const existing = await sql`SELECT id FROM users WHERE email = 'admin@iglesia.com'`
  if (existing.length === 0) {
    const result = await sql`
      INSERT INTO users (email, password_hash, role)
      VALUES ('admin@iglesia.com', ${passwordHash}, 'admin')
      RETURNING id
    `
    await sql`
      INSERT INTO members (user_id, first_name, last_name, is_active, tithes)
      VALUES (${result[0].id}, 'Administrador', 'Principal', true, false)
    `
    console.log("Admin user created: admin@iglesia.com / admin123")
  } else {
    console.log("Admin user already exists")
  }
}

seed().catch(console.error)
