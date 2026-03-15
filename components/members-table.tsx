"use client"

import { useState } from "react"
import { updateMember, deleteMember, createUser } from "@/lib/actions/admin"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Pencil, Trash2, Plus, Loader2, UserPlus } from "lucide-react"
import { toast } from "sonner"

interface Member {
  id: number
  user_id: number
  first_name: string
  last_name: string
  birth_date: string | null
  is_active: boolean
  tithes: boolean
  email: string
  created_at: string
}

export function MembersTable({ members }: { members: Member[] }) {
  const [editMember, setEditMember] = useState<Member | null>(null)
  const [deleteId, setDeleteId] = useState<number | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [creating, setCreating] = useState(false)

  async function handleUpdate(formData: FormData) {
    const result = await updateMember(formData)
    if (result.success) {
      toast.success("Miembro actualizado correctamente")
      setEditMember(null)
    }
  }

  async function handleDelete() {
    if (!deleteId) return
    await deleteMember(deleteId)
    toast.success("Miembro eliminado")
    setDeleteId(null)
  }

  async function handleCreate(formData: FormData) {
    setCreating(true)
    try {
      const result = await createUser(formData)
      if (result.error) {
        toast.error(result.error)
      } else if (result.success) {
        toast.success("Usuario creado exitosamente")
        setShowCreate(false)
      }
    } catch {
      toast.error("Error al crear usuario")
    } finally {
      setCreating(false)
    }
  }

  return (
    <>
      {/* Header con botón agregar */}
      <div className="flex items-center justify-between">
        <div />
        <Button onClick={() => setShowCreate(true)} className="gap-2">
          <UserPlus className="h-4 w-4" />
          Agregar usuario
        </Button>
      </div>

      {members.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
          <p className="text-lg font-medium text-muted-foreground">
            No hay miembros registrados
          </p>
          <p className="text-sm text-muted-foreground">
            Agrega usuarios directamente o crea invitaciones
          </p>
          <Button onClick={() => setShowCreate(true)} className="mt-4 gap-2">
            <Plus className="h-4 w-4" />
            Agregar primer usuario
          </Button>
        </div>
      ) : (
        <div className="rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Correo</TableHead>
                <TableHead>Nacimiento</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Diezma</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((member) => (
                <TableRow key={member.id}>
                  <TableCell className="font-medium">
                    {member.first_name} {member.last_name}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{member.email}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {member.birth_date
                      ? new Date(member.birth_date).toLocaleDateString("es-ES")
                      : "Sin registrar"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={member.is_active ? "default" : "secondary"}>
                      {member.is_active ? "Activo" : "Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={member.tithes ? "default" : "outline"}>
                      {member.tithes ? "Sí" : "No"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditMember(member)}
                        aria-label="Editar miembro"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setDeleteId(member.id)}
                        aria-label="Eliminar miembro"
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

      {/* Create User Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Agregar Usuario</DialogTitle>
            <DialogDescription>
              Crea un nuevo usuario con acceso a la plataforma
            </DialogDescription>
          </DialogHeader>
          <form action={handleCreate} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="createFirstName">Nombre *</Label>
                <Input id="createFirstName" name="firstName" placeholder="Juan" required />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="createLastName">Apellido *</Label>
                <Input id="createLastName" name="lastName" placeholder="Pérez" required />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="createEmail">Correo electrónico *</Label>
              <Input id="createEmail" name="email" type="email" placeholder="juan@ejemplo.com" required />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="createPassword">Contraseña *</Label>
              <Input id="createPassword" name="password" type="password" placeholder="Mínimo 6 caracteres" required />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="createBirthDate">Fecha de nacimiento</Label>
              <Input id="createBirthDate" name="birthDate" type="date" />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="createIsActive">Activo</Label>
              <Switch id="createIsActive" name="isActive" defaultChecked={true} />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="createTithes">Diezma</Label>
              <Switch id="createTithes" name="tithes" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowCreate(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={creating}>
                {creating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {creating ? "Creando..." : "Crear usuario"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editMember} onOpenChange={() => setEditMember(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Miembro</DialogTitle>
            <DialogDescription>
              Modifica la información del miembro
            </DialogDescription>
          </DialogHeader>
          {editMember && (
            <form action={handleUpdate} className="flex flex-col gap-4">
              <input type="hidden" name="id" value={editMember.id} />
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="firstName">Nombre</Label>
                  <Input id="firstName" name="firstName" defaultValue={editMember.first_name} required />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="lastName">Apellido</Label>
                  <Input id="lastName" name="lastName" defaultValue={editMember.last_name} required />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="birthDate">Fecha de nacimiento</Label>
                <Input
                  id="birthDate"
                  name="birthDate"
                  type="date"
                  defaultValue={editMember.birth_date?.split("T")[0] || ""}
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="isActive">Activo</Label>
                <Switch id="isActive" name="isActive" defaultChecked={editMember.is_active} />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="tithes">Diezma</Label>
                <Switch id="tithes" name="tithes" defaultChecked={editMember.tithes} />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setEditMember(null)}>
                  Cancelar
                </Button>
                <Button type="submit">Guardar cambios</Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar eliminación</DialogTitle>
            <DialogDescription>
              Esta acción no se puede deshacer. Se eliminará el miembro y su cuenta de usuario.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
