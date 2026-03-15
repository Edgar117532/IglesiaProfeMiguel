"use server"

import sql from "@/lib/db"
import { getSession } from "@/lib/auth"
import { revalidatePath } from "next/cache"
import crypto from "crypto"

export async function getMembers() {
  const session = await getSession()
  if (!session || session.role !== "admin") throw new Error("No autorizado")

  return sql`
    SELECT m.*, u.email 
    FROM members m 
    JOIN users u ON m.user_id = u.id 
    ORDER BY m.created_at DESC
  `
}

export async function getMembersStats() {
  const session = await getSession()
  if (!session || session.role !== "admin") throw new Error("No autorizado")

  const total = await sql`SELECT COUNT(*) as count FROM members`
  const active = await sql`SELECT COUNT(*) as count FROM members WHERE is_active = true`
  const tithers = await sql`SELECT COUNT(*) as count FROM members WHERE tithes = true`
  const pending = await sql`SELECT COUNT(*) as count FROM invitations WHERE status = 'pending'`

  return {
    total: Number(total[0].count),
    active: Number(active[0].count),
    tithers: Number(tithers[0].count),
    pendingInvitations: Number(pending[0].count),
  }
}

export async function updateMember(formData: FormData) {
  const session = await getSession()
  if (!session || session.role !== "admin") throw new Error("No autorizado")

  const id = Number(formData.get("id"))
  const firstName = formData.get("firstName") as string
  const lastName = formData.get("lastName") as string
  const birthDate = formData.get("birthDate") as string
  const isActive = formData.get("isActive") === "on"
  const tithes = formData.get("tithes") === "on"

  await sql`
    UPDATE members 
    SET first_name = ${firstName}, last_name = ${lastName}, 
        birth_date = ${birthDate || null}, is_active = ${isActive}, 
        tithes = ${tithes}, updated_at = NOW()
    WHERE id = ${id}
  `

  revalidatePath("/admin/miembros")
  return { success: true }
}

export async function deleteMember(id: number) {
  const session = await getSession()
  if (!session || session.role !== "admin") throw new Error("No autorizado")

  const member = await sql`SELECT user_id FROM members WHERE id = ${id}`
  if (member.length > 0) {
    await sql`DELETE FROM users WHERE id = ${member[0].user_id}`
  }

  revalidatePath("/admin/miembros")
  return { success: true }
}

export async function createInvitation(formData: FormData) {
  const firstName = formData.get("firstName") as string
  const lastName = formData.get("lastName") as string
  const imageUrl = formData.get("imageUrl") as string
  const type = (formData.get("type") as string) || "registration"
  const customMessage = formData.get("customMessage") as string
  const memberId = formData.get("memberId") as string

  if (type === "registration" && (!firstName || !lastName)) {
    return { error: "Nombre y apellido son obligatorios." }
  }

  if (type === "birthday" && !memberId) {
    return { error: "Debe seleccionar un miembro para la invitación de cumpleaños." }
  }

  const code = crypto.randomUUID()

  try {
    await sql`
      INSERT INTO invitations (code, first_name, last_name, created_by, image_url, type, custom_message, member_id)
      VALUES (
        ${code}, 
        ${firstName || null}, 
        ${lastName || null}, 
        1, 
        ${imageUrl || null},
        ${type},
        ${customMessage || null},
        ${memberId ? Number(memberId) : null}
      )
    `

    revalidatePath("/admin/invitaciones")
    return { success: true, code, imageUrl: imageUrl || null, type }
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : "Error desconocido"
    return { error: `Error DB: ${errorMsg}` }
  }
}

export async function getInvitations(type?: string) {
  const session = await getSession()
  if (!session || session.role !== "admin") throw new Error("No autorizado")

  if (type) {
    return sql`
      SELECT i.*, m.first_name as member_first_name, m.last_name as member_last_name, m.birth_date as member_birth_date
      FROM invitations i
      LEFT JOIN members m ON i.member_id = m.id
      WHERE i.type = ${type}
      ORDER BY i.created_at DESC
    `
  }

  return sql`
    SELECT i.*, m.first_name as member_first_name, m.last_name as member_last_name, m.birth_date as member_birth_date
    FROM invitations i
    LEFT JOIN members m ON i.member_id = m.id
    ORDER BY i.created_at DESC
  `
}

export async function getMembersWithBirthdays() {
  const session = await getSession()
  if (!session || session.role !== "admin") throw new Error("No autorizado")

  return sql`
    SELECT id, first_name, last_name, birth_date 
    FROM members 
    WHERE birth_date IS NOT NULL
    ORDER BY 
      EXTRACT(MONTH FROM birth_date),
      EXTRACT(DAY FROM birth_date)
  `
}

export async function deleteInvitation(id: number) {
  const session = await getSession()
  if (!session || session.role !== "admin") throw new Error("No autorizado")

  await sql`DELETE FROM invitations WHERE id = ${id}`
  revalidatePath("/admin/invitaciones")
  return { success: true }
}

export async function createUser(formData: FormData) {
  const session = await getSession()
  if (!session || session.role !== "admin") throw new Error("No autorizado")

  const { hash } = await import("bcryptjs")

  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const firstName = formData.get("firstName") as string
  const lastName = formData.get("lastName") as string
  const birthDate = formData.get("birthDate") as string
  const isActive = formData.get("isActive") === "on"
  const tithes = formData.get("tithes") === "on"

  if (!email || !password || !firstName || !lastName) {
    return { error: "Todos los campos obligatorios deben completarse." }
  }

  if (password.length < 6) {
    return { error: "La contraseña debe tener al menos 6 caracteres." }
  }

  // Verificar si el email ya existe
  const existing = await sql`SELECT id FROM users WHERE email = ${email}`
  if (existing.length > 0) {
    return { error: "Este correo ya está registrado." }
  }

  const passwordHash = await hash(password, 12)

  // Crear usuario
  const newUser = await sql`
    INSERT INTO users (email, password_hash, role) 
    VALUES (${email}, ${passwordHash}, 'member') 
    RETURNING id
  `

  // Crear perfil de miembro
  await sql`
    INSERT INTO members (user_id, first_name, last_name, birth_date, is_active, tithes) 
    VALUES (${newUser[0].id}, ${firstName}, ${lastName}, ${birthDate || null}, ${isActive}, ${tithes})
  `

  revalidatePath("/admin/miembros")
  return { success: true }
}
