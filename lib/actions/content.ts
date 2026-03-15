"use server"

import sql from "@/lib/db"
import { getSession } from "@/lib/auth"
import { revalidatePath } from "next/cache"

export async function createContent(formData: FormData) {
  const session = await getSession()
  if (!session || session.role !== "admin") throw new Error("No autorizado")

  const title = formData.get("title") as string
  const description = formData.get("description") as string
  const category = formData.get("category") as string
  const contentType = formData.get("contentType") as string
  const contentUrl = formData.get("contentUrl") as string
  const contentBody = formData.get("contentBody") as string
  const thumbnailUrl = formData.get("thumbnailUrl") as string

  if (!title || !category || !contentType) {
    return { error: "Título, categoría y tipo son obligatorios." }
  }

  await sql`
    INSERT INTO content (title, description, category, content_type, content_url, content_body, thumbnail_url, created_by)
    VALUES (${title}, ${description || null}, ${category}, ${contentType}, ${contentUrl || null}, ${contentBody || null}, ${thumbnailUrl || null}, ${session.userId})
  `

  revalidatePath(`/admin/contenido`)
  revalidatePath(`/dashboard/${category}`)
  return { success: true }
}

export async function getContent(category?: string) {
  if (category) {
    return sql`SELECT * FROM content WHERE category = ${category} ORDER BY created_at DESC`
  }
  return sql`SELECT * FROM content ORDER BY created_at DESC`
}

export async function getContentById(id: number) {
  const rows = await sql`SELECT * FROM content WHERE id = ${id}`
  return rows[0] || null
}

export async function updateContent(formData: FormData) {
  const session = await getSession()
  if (!session || session.role !== "admin") throw new Error("No autorizado")

  const id = Number(formData.get("id"))
  const title = formData.get("title") as string
  const description = formData.get("description") as string
  const contentType = formData.get("contentType") as string
  const contentUrl = formData.get("contentUrl") as string
  const contentBody = formData.get("contentBody") as string
  const thumbnailUrl = formData.get("thumbnailUrl") as string

  await sql`
    UPDATE content 
    SET title = ${title}, description = ${description || null}, 
        content_type = ${contentType}, content_url = ${contentUrl || null}, 
        content_body = ${contentBody || null}, thumbnail_url = ${thumbnailUrl || null},
        updated_at = NOW()
    WHERE id = ${id}
  `

  revalidatePath(`/admin/contenido`)
  return { success: true }
}

export async function deleteContent(id: number) {
  const session = await getSession()
  if (!session || session.role !== "admin") throw new Error("No autorizado")

  await sql`DELETE FROM content WHERE id = ${id}`
  revalidatePath(`/admin/contenido`)
  return { success: true }
}
