"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { createInvitation, deleteInvitation } from "@/lib/actions/admin"
import { toast } from "sonner"
import { Plus, Trash2, Share2, Copy, Loader2 } from "lucide-react"

type Invitation = {
  id: number
  code: string
  first_name: string
  last_name: string
  status: string
  image_url: string | null
  created_at: string
  expires_at: string
}

export function RegistrationInvitations({ invitations }: { invitations: Invitation[] }) {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [newCode, setNewCode] = useState<string | null>(null)
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    if (!firstName.trim() || !lastName.trim()) {
      toast.error("Nombre y apellido son obligatorios")
      return
    }
    
    setLoading(true)

    try {
      const formData = new FormData()
      formData.set("firstName", firstName.trim())
      formData.set("lastName", lastName.trim())
      formData.set("type", "registration")

      const result = await createInvitation(formData)
      
      if (result.error) {
        toast.error(result.error)
      } else if (result.code) {
        toast.success("Invitacion creada exitosamente")
        setNewCode(result.code)
      }
    } catch {
      toast.error("Error al crear la invitacion")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Estas seguro de eliminar esta invitacion?")) return

    try {
      await deleteInvitation(id)
      toast.success("Invitacion eliminada")
    } catch {
      toast.error("Error al eliminar la invitacion")
    }
  }

  const copyLink = (code: string) => {
    const link = `${window.location.origin}/register?code=${code}`
    navigator.clipboard.writeText(link)
    toast.success("Enlace copiado al portapapeles")
  }

  const shareWhatsApp = (invitation: Invitation | { code: string; first_name?: string; last_name?: string }) => {
    const link = `${window.location.origin}/register?code=${invitation.code}`
    const name = invitation.first_name && invitation.last_name 
      ? `${invitation.first_name} ${invitation.last_name}` 
      : ""
    
    const message = name 
      ? `Hola ${name}, has sido invitado/a a unirte a nuestra comunidad de fe.\n\nRegistrate aqui: ${link}`
      : `Has sido invitado/a a unirte a nuestra comunidad de fe.\n\nRegistrate aqui: ${link}`

    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, "_blank")
  }

  const resetForm = () => {
    setNewCode(null)
    setFirstName("")
    setLastName("")
    setIsOpen(false)
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("es", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Formularios de Invitacion</CardTitle>
          <CardDescription>
            Crea invitaciones para que nuevos miembros se registren
          </CardDescription>
        </div>
        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Nueva Invitacion
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Crear Invitacion</DialogTitle>
              <DialogDescription>
                Ingresa los datos del nuevo invitado
              </DialogDescription>
            </DialogHeader>

            {newCode ? (
              <div className="space-y-4">
                <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-center">
                  <p className="text-sm text-green-800 mb-2">Invitacion creada con exito</p>
                  <p className="font-mono text-xs break-all text-green-600">{newCode}</p>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => copyLink(newCode)} variant="outline" className="flex-1">
                    <Copy className="h-4 w-4 mr-2" />
                    Copiar enlace
                  </Button>
                  <Button
                    onClick={() => shareWhatsApp({ code: newCode, first_name: firstName, last_name: lastName })}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <Share2 className="h-4 w-4 mr-2" />
                    WhatsApp
                  </Button>
                </div>
                <Button onClick={resetForm} variant="ghost" className="w-full">
                  Crear otra invitacion
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">Nombre</Label>
                    <Input 
                      id="firstName" 
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Apellido</Label>
                    <Input 
                      id="lastName" 
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required 
                    />
                  </div>
                </div>

                <DialogFooter>
                  <Button type="submit" disabled={loading} className="w-full">
                    {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                    {loading ? "Creando..." : "Crear Invitacion"}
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
            No hay invitaciones. Crea una nueva para comenzar.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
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
                    <Badge variant={inv.status === "pending" ? "secondary" : inv.status === "accepted" ? "default" : "destructive"}>
                      {inv.status === "pending" ? "Pendiente" : inv.status === "accepted" ? "Aceptada" : "Expirada"}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatDate(inv.created_at)}</TableCell>
                  <TableCell>{formatDate(inv.expires_at)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" onClick={() => copyLink(inv.code)} title="Copiar enlace">
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => shareWhatsApp(inv)} className="text-green-600" title="Compartir por WhatsApp">
                        <Share2 className="h-4 w-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => handleDelete(inv.id)} className="text-destructive" title="Eliminar">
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
  )
}
