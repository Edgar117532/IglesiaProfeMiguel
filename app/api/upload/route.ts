import { put } from "@vercel/blob"
import { type NextRequest, NextResponse } from "next/server"
import { jwtVerify } from "jose"

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || "default-secret-change-me-in-production"
)

async function verifySession(request: NextRequest) {
  const token = request.cookies.get("session")?.value
  if (!token) return null
  
  try {
    const { payload } = await jwtVerify(token, secret)
    return payload as { userId: number; role: string }
  } catch {
    return null
  }
}

export async function POST(request: NextRequest) {
  try {
    // Verificar que BLOB_READ_WRITE_TOKEN existe
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return NextResponse.json({ 
        error: "Almacenamiento no configurado" 
      }, { status: 500 })
    }

    // Verificar autenticación directamente desde cookies
    const session = await verifySession(request)
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No se proporcionó archivo" }, { status: 400 })
    }

    // Validar tipo de archivo (solo PNG y JPG)
    const allowedTypes = ["image/png", "image/jpeg", "image/jpg"]
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: "Solo se permiten archivos PNG o JPG" },
        { status: 400 }
      )
    }

    // Validar tamaño (máximo 5MB)
    const maxSize = 5 * 1024 * 1024
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: "El archivo no debe superar 5MB" },
        { status: 400 }
      )
    }

    // Generar nombre único
    const timestamp = Date.now()
    const extension = file.type === "image/png" ? "png" : "jpg"
    const fileName = `invitaciones/${timestamp}.${extension}`

    // Subir a Vercel Blob (privado - el tipo del store)
    const blob = await put(fileName, file, {
      access: "private",
      addRandomSuffix: true,
    })

    // Construir URL pública a través de nuestra API
    return NextResponse.json({ 
      url: `/api/file?pathname=${encodeURIComponent(blob.pathname)}`,
      success: true
    })
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Error desconocido"
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
