"use client"

import { useState, useRef } from "react"
import { createInvitation, deleteInvitation } from "@/lib/actions/admin"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Plus, Copy, Trash2, Send, Upload, X, Loader2 } from "lucide-react"
import { toast } from "sonner"
import Image from "next/image"

interface Invitation {
  id: number
  code: string
  first_name: string
  last_name: string
  status: string
  created_at: string
  expires_at: string
  image_url?: string | null
}

export function InvitationsManager({ invitations }: { invitations: Invitation[] }) {
  const [showCreate, setShowCreate] = useState(false)
  const [newCode, setNewCode] = useState<string | null>(null)
  const [newName, setNewName] = useState("")
  const [newImageUrl, setNewImageUrl] = useState<string | null>(null)
  const [imagePreview, setImagePreview] = useState<string>("")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [creating, setCreating] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  async function uploadImage(file: File): Promise<string | null> {
    const formData = new FormData()
    formData.append("file", file)

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Error al subir imagen")
      }

      const data = await response.json()
      return data.url
    } catch (error) {
      console.error("Error uploading:", error)
      toast.error(error instanceof Error ? error.message : "Error al subir imagen")
      return null
    }
  }

  async function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setCreating(true)

    const form = e.currentTarget
    const formData = new FormData(form)

    try {
      // Si hay imagen, subirla primero
      let imageUrl: string | null = null
      if (imageFile) {
        setUploading(true)
        imageUrl = await uploadImage(imageFile)
        setUploading(false)

        if (!imageUrl) {
          setCreating(false)
          return
        }
      }

      // Agregar URL de imagen al formData
      if (imageUrl) {
        formData.set("imageUrl", imageUrl)
      }

      const result = await createInvitation(formData)
      if (result.error) {
        toast.error(result.error)
      } else if (result.code) {
        setNewCode(result.code)
        setNewName(`${formData.get("firstName")} ${formData.get("lastName")}`)
        setNewImageUrl(imageUrl)
        toast.success("Invitación creada exitosamente")
      }
    } catch {
      toast.error("Error al crear invitación")
    } finally {
      setCreating(false)
    }
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    // Validar tipo
    if (!["image/png", "image/jpeg", "image/jpg"].includes(file.type)) {
      toast.error("Solo se permiten archivos PNG o JPG")
      return
    }

    // Validar tamaño (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("El archivo no debe superar 5MB")
      return
    }

    setImageFile(file)
    
    // Crear preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setImagePreview(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  function removeImage() {
    setImageFile(null)
    setImagePreview("")
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  function getRegisterUrl(code: string) {
    const baseUrl = typeof window !== "undefined" ? window.location.origin : ""
    return `${baseUrl}/register?code=${code}`
  }

  function copyLink(code: string) {
    navigator.clipboard.writeText(getRegisterUrl(code))
    toast.success("Enlace copiado al portapapeles")
  }

  function shareWhatsApp(code: string, name: string, imageUrl?: string | null) {
    const url = getRegisterUrl(code)
    let message = `Hola ${name}, te invitamos a unirte a nuestra comunidad de fe.\n\nUsa este enlace para registrarte:\n${url}`
    
    // WhatsApp permite enviar una imagen si se incluye el URL
    if (imageUrl) {
      message += `\n\nVer imagen de invitación:\n${imageUrl}`
    }
    
    const encodedMessage = encodeURIComponent(message)
    window.open(`https://wa.me/?text=${encodedMessage}`, "_blank")
  }

  async function handleDelete(id: number) {
    await deleteInvitation(id)
    toast.success("Invitación eliminada")
  }

  function getStatusBadge(status: string, expiresAt: string) {
    if (status === "accepted") return <Badge variant="default">Aceptada</Badge>
    if (new Date(expiresAt) < new Date()) return <Badge variant="destructive">Expirada</Badge>
    return <Badge variant="secondary">Pendiente</Badge>
  }

  function resetForm() {
    setShowCreate(false)
    setNewCode(null)
    setImagePreview("")
    setImageFile(null)
    setNewImageUrl(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <div />
        <Button onClick={() => { setShowCreate(true); setNewCode(null); resetForm() }} className="gap-2">
          <Plus className="h-4 w-4" />
          Nueva invitación
        </Button>
      </div>

      {invitations.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
          <p className="text-lg font-medium text-muted-foreground">
            No hay invitaciones
          </p>
          <p className="text-sm text-muted-foreground">
            Crea una invitación para agregar nuevos miembros
          </p>
        </div>
      ) : (
        <div className="rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Imagen</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Creada</TableHead>
                <TableHead>Expira</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invitations.map((inv) => (
                <TableRow key={inv.id}>
                  <TableCell className="font-medium">
                    {inv.first_name} {inv.last_name}
                  </TableCell>
                  <TableCell>
                    {inv.image_url ? (
                      <div className="relative h-10 w-10 overflow-hidden rounded">
                        <Image
                          src={inv.image_url}
                          alt="Imagen de invitación"
                          fill
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-sm">-</span>
                    )}
                  </TableCell>
                  <TableCell>{getStatusBadge(inv.status, inv.expires_at)}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(inv.created_at).toLocaleDateString("es-ES")}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(inv.expires_at).toLocaleDateString("es-ES")}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      {inv.status === "pending" && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => copyLink(inv.code)}
                            aria-label="Copiar enlace"
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => shareWhatsApp(inv.code, inv.first_name, inv.image_url)}
                            aria-label="Compartir por WhatsApp"
                            className="text-green-600 hover:text-green-700"
                          >
                            <Send className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(inv.id)}
                        aria-label="Eliminar invitación"
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Create Invitation Dialog */}
      <Dialog open={showCreate} onOpenChange={resetForm}>
        <DialogContent className="max-w-lg">
          {!newCode ? (
            <>
              <DialogHeader>
                <DialogTitle>Nueva Invitación</DialogTitle>
                <DialogDescription>
                  Ingresa el nombre de la persona a invitar y opcionalmente una imagen para compartir por WhatsApp.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleCreate} className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="firstName">Nombre</Label>
                    <Input id="firstName" name="firstName" placeholder="Juan" required />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="lastName">Apellido</Label>
                    <Input id="lastName" name="lastName" placeholder="Pérez" required />
                  </div>
                </div>
                
                {/* Upload de imagen */}
                <div className="flex flex-col gap-2">
                  <Label className="flex items-center gap-2">
                    <Upload className="h-4 w-4" />
                    Imagen de invitación (opcional)
                  </Label>
                  
                  {!imagePreview ? (
                    <div 
                      className="flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 cursor-pointer hover:bg-muted/50 transition-colors"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="h-8 w-8 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground text-center">
                        Haz clic o arrastra una imagen PNG o JPG
                      </p>
                      <p className="text-xs text-muted-foreground">Máximo 5MB</p>
                    </div>
                  ) : (
                    <div className="relative">
                      <div className="relative h-40 w-full overflow-hidden rounded-lg border">
                        <Image
                          src={imagePreview}
                          alt="Vista previa"
                          fill
                          className="object-cover"
                        />
                      </div>
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 h-6 w-6"
                        onClick={removeImage}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/jpg"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={creating || uploading}>
                    {(creating || uploading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {uploading ? "Subiendo imagen..." : creating ? "Creando..." : "Crear invitación"}
                  </Button>
                </DialogFooter>
              </form>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Invitación creada</DialogTitle>
                <DialogDescription>
                  Comparte este enlace con {newName} por WhatsApp
                </DialogDescription>
              </DialogHeader>

              {newImageUrl && (
                <div className="relative h-40 w-full overflow-hidden rounded-lg">
                  <Image
                    src={newImageUrl}
                    alt="Imagen de invitación"
                    fill
                    className="object-cover"
                  />
                </div>
              )}

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Enlace de registro</CardTitle>
                </CardHeader>
                <CardContent>
                  <code className="block rounded bg-muted p-3 text-xs break-all text-foreground">
                    {getRegisterUrl(newCode)}
                  </code>
                </CardContent>
              </Card>
              <DialogFooter className="flex-col gap-2 sm:flex-row">
                <Button variant="outline" onClick={() => copyLink(newCode)} className="gap-2">
                  <Copy className="h-4 w-4" />
                  Copiar enlace
                </Button>
                <Button 
                  onClick={() => shareWhatsApp(newCode, newName, newImageUrl)} 
                  className="gap-2 bg-green-600 hover:bg-green-700 text-white"
                >
                  <Send className="h-4 w-4" />
                  Enviar por WhatsApp
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
