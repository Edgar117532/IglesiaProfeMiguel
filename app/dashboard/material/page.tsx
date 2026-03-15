import { getContent } from "@/lib/actions/content"
import { ContentGrid } from "@/components/content-grid"
import { FolderOpen } from "lucide-react"

export default async function MaterialPage() {
  const items = await getContent("material")

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <FolderOpen className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Material</h1>
          <p className="text-muted-foreground">Recursos de estudio, PDFs, documentos y más</p>
        </div>
      </div>
      <ContentGrid items={items} emptyMessage="No hay material disponible" />
    </div>
  )
}
