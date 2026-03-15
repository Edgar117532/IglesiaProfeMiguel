"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createInvitation, deleteInvitation } from "@/lib/actions/admin"
import { toast } from "sonner"
import { Plus, Trash2, Share2, Loader2, Cake, Calendar, ImageIcon, X } from "lucide-react"
import Image from "next/image"

type Member = {
  id: number
  first_name: string
  last_name: string
  birth_date: string | null
  email?: string
}

type BirthdayInvitation = {
  id: number
  code: string
  member_id: number | null
  member_first_name: string | null
  member_last_name: string | null
  member_birth_date: string | null
  custom_message: string | null
  image_url: string | null
  created_at: string
  status: string
}

type Props = {
  invitations: BirthdayInvitation[]
  members: Member[]
  allMembers: Member[]
}

export function BirthdayInvitations({ invitations, members, allMembers }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [selectedMember, setSelectedMember] = useState<string>("")
  const [customMessage, setCustomMessage] = useState("")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [createdInvitation, setCreatedInvitation] = useState<{ imageUrl: string | null, member: Member | null, message: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Obtener miembros con cumpleaños este mes
  const today = new Date()
  const currentMonth = today.getMonth()
  
  const birthdaysThisMonth = members.filter((m) => {
    if (!m.birth_date) return false
    const birthDate = new Date(m.birth_date)
    return birthDate.getMonth() === currentMonth
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!["image/png", "image/jpeg", "image/jpg"].includes(file.type)) {
      toast.error("Solo se permiten archivos PNG o JPG")
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("La imagen no debe superar 5MB")
      return
    }

    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const removeImage = () => {
    setImageFile(null)
    setImagePreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const uploadImage = async (): Promise<string | null> => {
    if (!imageFile) return null

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append("file", imageFile)

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      // Verificar que la respuesta sea JSON
      const contentType = response.headers.get("content-type")
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Error del servidor. Intenta de nuevo.")
      }

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Error al subir imagen")
      }

      // Construir URL absoluta para WhatsApp
      const absoluteUrl = data.url.startsWith("http") 
        ? data.url 
        : `${window.location.origin}${data.url}`
      
      return absoluteUrl
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Error al subir la imagen")
      return null
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    if (!selectedMember) {
      toast.error("Debes seleccionar un miembro")
      return
    }
    
    // Capturar el mensaje antes de operaciones async
    const message = customMessage
    
    setLoading(true)

    try {
      // Subir imagen primero si existe
      let imageUrl: string | null = null
      if (imageFile) {
        imageUrl = await uploadImage()
        if (!imageUrl && imageFile) {
          setLoading(false)
          return
        }
      }

      // Crear FormData manualmente
      const formData = new FormData()
      formData.set("type", "birthday")
      formData.set("memberId", selectedMember)
      formData.set("customMessage", message)
      if (imageUrl) {
        formData.set("imageUrl", imageUrl)
      }

      const result = await createInvitation(formData)
      if (result.error) {
        toast.error(result.error)
      } else {
        toast.success("Felicitacion de cumpleanos creada")
        const member = allMembers.find(m => m.id === Number(selectedMember))
        setCreatedInvitation({ 
          imageUrl: imageUrl, 
          member: member || null,
          message: message
        })
      }
    } catch {
      toast.error("Error al crear la felicitacion")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Estas seguro de eliminar esta felicitacion?")) return

    try {
      await deleteInvitation(id)
      toast.success("Felicitacion eliminada")
    } catch {
      toast.error("Error al eliminar la felicitacion")
    }
  }

  const shareWhatsApp = (invitation: BirthdayInvitation) => {
    const name = `${invitation.member_first_name} ${invitation.member_last_name}`
    const message = invitation.custom_message || 
      `Feliz cumpleanos ${name}! Que Dios te bendiga en este dia tan especial. Con mucho carino, tu familia de la iglesia.`
    
    let fullMessage = message
    if (invitation.image_url) {
      fullMessage += `\n\nTe enviamos esta imagen especial: ${invitation.image_url}`
    }

    window.open(`https://wa.me/?text=${encodeURIComponent(fullMessage)}`, "_blank")
  }

  const shareWhatsAppDirect = () => {
    if (!createdInvitation?.member) return
    
    const name = `${createdInvitation.member.first_name} ${createdInvitation.member.last_name}`
    const message = createdInvitation.message || 
      `Feliz cumpleanos ${name}! Que Dios te bendiga en este dia tan especial. Con mucho carino, tu familia de la iglesia.`
    
    let fullMessage = message
    if (createdInvitation.imageUrl) {
      fullMessage += `\n\nTe enviamos esta imagen especial: ${createdInvitation.imageUrl}`
    }

    window.open(`https://wa.me/?text=${encodeURIComponent(fullMessage)}`, "_blank")
  }

  const resetForm = () => {
    setCreatedInvitation(null)
    setCustomMessage("")
    setSelectedMember("")
    setImageFile(null)
    setImagePreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
    setIsOpen(false)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("es", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  const formatBirthday = (date: string | null) => {
    if (!date) return "-"
    return new Date(date).toLocaleDateString("es", {
      day: "numeric",
      month: "long",
    })
  }

  return (
    <div className="space-y-6">
      {/* Cumpleaños del mes */}
      {birthdaysThisMonth.length > 0 && (
        <Card className="border-accent/50 bg-accent/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-accent-foreground">
              <Cake className="h-5 w-5" />
              Cumpleanos de este mes
            </CardTitle>
            <CardDescription>
              Hermanos que cumplen anos en {today.toLocaleDateString("es", { month: "long" })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {birthdaysThisMonth.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-background border"
                >
                  <div>
                    <p className="font-medium">{member.first_name} {member.last_name}</p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatBirthday(member.birth_date)}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-green-600 border-green-600 hover:bg-green-50"
                    onClick={() => {
                      setSelectedMember(member.id.toString())
                      setIsOpen(true)
                    }}
                  >
                    <Share2 className="h-4 w-4 mr-1" />
                    Felicitar
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Crear felicitación */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Felicitaciones de Cumpleanos</CardTitle>
            <CardDescription>
              Crea felicitaciones personalizadas con imagen para enviar por WhatsApp
            </CardDescription>
          </div>
          <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Nueva Felicitacion
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Cake className="h-5 w-5" />
                  Crear Felicitacion de Cumpleanos
                </DialogTitle>
                <DialogDescription>
                  Selecciona un miembro, sube una imagen y personaliza el mensaje
                </DialogDescription>
              </DialogHeader>

              {createdInvitation ? (
                <div className="space-y-4">
                  <div className="rounded-lg bg-muted p-4 text-center">
                    <Cake className="h-8 w-8 mx-auto mb-2 text-accent" />
                    <p className="font-medium">Felicitacion lista para enviar</p>
                    <p className="text-sm text-muted-foreground">
                      Para: {createdInvitation.member?.first_name} {createdInvitation.member?.last_name}
                    </p>
                  </div>
                  
                  {createdInvitation.imageUrl && (
                    <div className="rounded-lg overflow-hidden border">
                      <Image
                        src={createdInvitation.imageUrl}
                        alt="Imagen de cumpleanos"
                        width={400}
                        height={200}
                        className="w-full h-40 object-cover"
                      />
                    </div>
                  )}

                  <Button
                    onClick={shareWhatsAppDirect}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    <Share2 className="h-4 w-4 mr-2" />
                    Enviar por WhatsApp
                  </Button>
                  <Button onClick={resetForm} variant="ghost" className="w-full">
                    Crear otra felicitacion
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Seleccionar Miembro</Label>
                    <Select value={selectedMember} onValueChange={setSelectedMember} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona un miembro" />
                      </SelectTrigger>
                      <SelectContent>
                        {allMembers.map((member) => (
                          <SelectItem key={member.id} value={member.id.toString()}>
                            {member.first_name} {member.last_name}
                            {member.birth_date && (
                              <span className="text-muted-foreground ml-2">
                                ({formatBirthday(member.birth_date)})
                              </span>
                            )}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="customMessage">Mensaje personalizado (opcional)</Label>
                    <Textarea
                      id="customMessage"
                      name="customMessage"
                      placeholder="Feliz cumpleanos! Que Dios te bendiga en este dia tan especial..."
                      rows={3}
                      value={customMessage}
                      onChange={(e) => setCustomMessage(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Imagen de felicitacion (opcional)</Label>
                    
                    {imagePreview ? (
                      <div className="relative rounded-lg overflow-hidden border">
                        <Image
                          src={imagePreview}
                          alt="Preview"
                          width={400}
                          height={200}
                          className="w-full h-40 object-cover"
                        />
                        <Button
                          type="button"
                          size="icon"
                          variant="destructive"
                          className="absolute top-2 right-2 h-8 w-8"
                          onClick={removeImage}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary hover:bg-muted/50 transition-colors"
                      >
                        <ImageIcon className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
                        <p className="text-sm text-muted-foreground">
                          Haz clic para seleccionar una imagen
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          PNG o JPG (max 5MB)
                        </p>
                      </div>
                    )}
                    
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/jpg"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>

                  <DialogFooter>
                    <Button type="submit" disabled={loading || uploading || !selectedMember} className="w-full">
                      {(loading || uploading) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      {uploading ? "Subiendo imagen..." : loading ? "Creando..." : "Crear Felicitacion"}
                    </Button>
                  </DialogFooter>
                </form>
              )}
            </DialogContent>
          </Dialog>
        </CardHeader>

        <CardContent>
          {invitations.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No hay felicitaciones de cumpleanos. Crea una nueva para comenzar.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Miembro</TableHead>
                  <TableHead>Cumpleanos</TableHead>
                  <TableHead>Imagen</TableHead>
                  <TableHead>Creada</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invitations.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell className="font-medium">
                      {inv.member_first_name} {inv.member_last_name}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="flex items-center gap-1 w-fit">
                        <Cake className="h-3 w-3" />
                        {formatBirthday(inv.member_birth_date)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {inv.image_url ? (
                        <Image
                          src={inv.image_url}
                          alt="Imagen"
                          width={40}
                          height={40}
                          className="h-10 w-10 rounded object-cover"
                        />
                      ) : (
                        <span className="text-muted-foreground text-sm">-</span>
                      )}
                    </TableCell>
                    <TableCell>{formatDate(inv.created_at)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => shareWhatsApp(inv)}
                          className="text-green-600"
                          title="Enviar por WhatsApp"
                        >
                          <Share2 className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDelete(inv.id)}
                          className="text-destructive"
                          title="Eliminar"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
