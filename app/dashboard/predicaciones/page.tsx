import { getContent } from "@/lib/actions/content"
import { ContentGrid } from "@/components/content-grid"
import { BookOpen } from "lucide-react"

export default async function PredicacionesPage() {
  const items = await getContent("predicaciones")

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <BookOpen className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Predicaciones</h1>
          <p className="text-muted-foreground">Mensajes, enseñanzas y estudios bíblicos</p>
        </div>
      </div>
      <ContentGrid items={items} emptyMessage="No hay predicaciones disponibles" />
    </div>
  )
}
