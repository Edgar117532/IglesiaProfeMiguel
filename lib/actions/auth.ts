"use server"

import sql from "@/lib/db"
import { signToken, setSessionCookie, deleteSessionCookie } from "@/lib/auth"
import { compare, hash } from "bcryptjs"
import { redirect } from "next/navigation"

export async function loginAction(formData: FormData) {
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  if (!email || !password) {
    return { error: "Correo y contraseña son obligatorios." }
  }

  const rows = await sql`SELECT id, email, password_hash, role FROM users WHERE email = ${email}`

  if (rows.length === 0) {
    return { error: "Credenciales incorrectas." }
  }

  const user = rows[0]
  const valid = await compare(password, user.password_hash)

  if (!valid) {
    return { error: "Credenciales incorrectas." }
  }

  const token = await signToken({ userId: user.id, role: user.role })
  await setSessionCookie(token)

  if (user.role === "admin") {
    redirect("/admin")
  } else {
    redirect("/dashboard")
  }
}

export async function registerAction(formData: FormData) {
  const code = formData.get("code") as string
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const confirmPassword = formData.get("confirmPassword") as string
  const firstName = formData.get("firstName") as string
  const lastName = formData.get("lastName") as string

  if (!email || !password) {
    return { error: "Correo y contraseña son obligatorios." }
  }

  if (password !== confirmPassword) {
    return { error: "Las contraseñas no coinciden." }
  }

  if (password.length < 6) {
    return { error: "La contraseña debe tener al menos 6 caracteres." }
  }

  // Check if email exists
  const existing = await sql`SELECT id FROM users WHERE email = ${email}`
  if (existing.length > 0) {
    return { error: "Este correo ya está registrado." }
  }

  const passwordHash = await hash(password, 12)
  let memberFirstName = firstName || "Usuario"
  let memberLastName = lastName || ""

  // If invitation code provided, verify and use it
  if (code) {
    const invitations = await sql`
      SELECT id, first_name, last_name, status, expires_at 
      FROM invitations 
      WHERE code = ${code}
    `

    if (invitations.length > 0) {
      const invitation = invitations[0]

      if (invitation.status === "pending" && new Date(invitation.expires_at) >= new Date()) {
        memberFirstName = invitation.first_name
        memberLastName = invitation.last_name
        // Mark invitation as used
        await sql`UPDATE invitations SET status = 'accepted' WHERE id = ${invitation.id}`
      }
    }
  }

  // Create user
  const newUser = await sql`
    INSERT INTO users (email, password_hash, role) 
    VALUES (${email}, ${passwordHash}, 'member') 
    RETURNING id
  `

  // Create member profile
  await sql`
    INSERT INTO members (user_id, first_name, last_name, is_active, tithes) 
    VALUES (${newUser[0].id}, ${memberFirstName}, ${memberLastName}, true, false)
  `

  const token = await signToken({ userId: newUser[0].id, role: "member" })
  await setSessionCookie(token)

  redirect("/dashboard")
}

export async function logoutAction() {
  await deleteSessionCookie()
  redirect("/login")
}
