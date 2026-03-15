import { getContent } from "@/lib/actions/content"
import { ContentManager } from "@/components/content-manager"
import { Suspense } from "react"

export default async function AdminContentPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string }>
}) {
  const params = await searchParams
  const category = params.cat
  const items = await getContent(category)

  const title = category
    ? { alabanzas: "Alabanzas", predicaciones: "Predicaciones", material: "Material" }[category] || "Contenido"
    : "Todo el Contenido"

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">{title}</h1>
        <p className="text-muted-foreground">
          Gestiona los recursos disponibles para los miembros
        </p>
      </div>

      <Suspense fallback={<div className="animate-pulse h-64 rounded-lg bg-muted" />}>
        <ContentManager items={items} filterCategory={category} />
      </Suspense>
    </div>
  )
}
