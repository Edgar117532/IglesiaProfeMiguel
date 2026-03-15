"use client"

import { useState } from "react"
import { createContent, deleteContent } from "@/lib/actions/content"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Plus, Trash2, ExternalLink } from "lucide-react"
import { toast } from "sonner"

interface ContentItem {
  id: number
  title: string
  description: string | null
  category: string
  content_type: string
  content_url: string | null
  content_body: string | null
  thumbnail_url: string | null
  created_at: string
}

const categoryLabels: Record<string, string> = {
  alabanzas: "Alabanzas",
  predicaciones: "Predicaciones",
  material: "Material",
}

const typeLabels: Record<string, string> = {
  youtube: "YouTube",
  audio: "Audio",
  pdf: "PDF",
  link: "Enlace",
  text: "Texto",
}

export function ContentManager({
  items,
  filterCategory,
}: {
  items: ContentItem[]
  filterCategory?: string
}) {
  const [showCreate, setShowCreate] = useState(false)
  const [contentType, setContentType] = useState("youtube")

  const filtered = filterCategory
    ? items.filter((i) => i.category === filterCategory)
    : items

  async function handleCreate(formData: FormData) {
    const result = await createContent(formData)
    if (result.error) {
      toast.error(result.error)
    } else {
      toast.success("Contenido creado exitosamente")
      setShowCreate(false)
    }
  }

  async function handleDelete(id: number) {
    await deleteContent(id)
    toast.success("Contenido eliminado")
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <div />
        <Button onClick={() => setShowCreate(true)} className="gap-2">
          <Plus className="h-4 w-4" />
          Agregar contenido
        </Button>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
          <p className="text-lg font-medium text-muted-foreground">
            No hay contenido
          </p>
          <p className="text-sm text-muted-foreground">
            Agrega contenido para que los miembros puedan verlo
          </p>
        </div>
      ) : (
        <div className="rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Título</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">{item.title}</span>
                      {item.description && (
                        <span className="text-xs text-muted-foreground line-clamp-1">
                          {item.description}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {categoryLabels[item.category] || item.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {typeLabels[item.content_type] || item.content_type}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(item.created_at).toLocaleDateString("es-ES")}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      {item.content_url && (
                        <Button variant="ghost" size="icon" asChild>
                          <a href={item.content_url} target="_blank" rel="noopener noreferrer" aria-label="Abrir enlace">
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(item.id)}
                        aria-label="Eliminar contenido"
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

      {/* Create Content Dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Agregar contenido</DialogTitle>
            <DialogDescription>
              Agrega un nuevo recurso para los miembros
            </DialogDescription>
          </DialogHeader>
          <form action={handleCreate} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="title">Título</Label>
              <Input id="title" name="title" placeholder="Título del contenido" required />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="description">Descripción</Label>
              <Textarea id="description" name="description" placeholder="Descripción breve..." rows={2} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label>Categoría</Label>
                <Select name="category" defaultValue={filterCategory || "alabanzas"}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="alabanzas">Alabanzas</SelectItem>
                    <SelectItem value="predicaciones">Predicaciones</SelectItem>
                    <SelectItem value="material">Material</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label>Tipo de contenido</Label>
                <Select name="contentType" defaultValue="youtube" onValueChange={setContentType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="youtube">Video YouTube</SelectItem>
                    <SelectItem value="audio">Audio</SelectItem>
                    <SelectItem value="pdf">PDF</SelectItem>
                    <SelectItem value="link">Enlace externo</SelectItem>
                    <SelectItem value="text">Texto / Letra</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {contentType !== "text" && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="contentUrl">
                  {contentType === "youtube" ? "URL de YouTube" : "URL del recurso"}
                </Label>
                <Input
                  id="contentUrl"
                  name="contentUrl"
                  type="url"
                  placeholder={
                    contentType === "youtube"
                      ? "https://www.youtube.com/watch?v=..."
                      : "https://ejemplo.com/recurso"
                  }
                />
              </div>
            )}

            {(contentType === "text" || contentType === "youtube") && (
              <div className="flex flex-col gap-2">
                <Label htmlFor="contentBody">
                  {contentType === "text" ? "Contenido" : "Letra / Notas (opcional)"}
                </Label>
                <Textarea
                  id="contentBody"
                  name="contentBody"
                  placeholder={
                    contentType === "text"
                      ? "Escribe el contenido aquí..."
                      : "Letra de la canción, notas del sermón..."
                  }
                  rows={5}
                />
              </div>
            )}

            <input type="hidden" name="thumbnailUrl" value="" />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowCreate(false)}>
                Cancelar
              </Button>
              <Button type="submit">Crear contenido</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
