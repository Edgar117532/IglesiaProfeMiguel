import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ExternalLink, Play } from "lucide-react"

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

function getYouTubeId(url: string): string | null {
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([^&?#]+)/
  )
  return match ? match[1] : null
}

function getTypeBadge(type: string) {
  const labels: Record<string, string> = {
    youtube: "YouTube",
    audio: "Audio",
    pdf: "PDF",
    link: "Enlace",
    text: "Texto",
  }
  return labels[type] || type
}

export function ContentGrid({ items, emptyMessage }: { items: ContentItem[]; emptyMessage: string }) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
        <p className="text-lg font-medium text-muted-foreground">{emptyMessage}</p>
        <p className="text-sm text-muted-foreground">
          El contenido aparecerá aquí cuando esté disponible
        </p>
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <Card key={item.id} className="flex flex-col overflow-hidden">
          {/* YouTube thumbnail */}
          {item.content_type === "youtube" && item.content_url && (
            <div className="relative aspect-video bg-muted">
              {(() => {
                const ytId = getYouTubeId(item.content_url)
                return ytId ? (
                  <a
                    href={item.content_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                  >
                    <img
                      src={`https://img.youtube.com/vi/${ytId}/mqdefault.jpg`}
                      alt={item.title}
                      className="h-full w-full object-cover"
                      crossOrigin="anonymous"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/90">
                        <Play className="h-5 w-5 text-primary-foreground ml-0.5" />
                      </div>
                    </div>
                  </a>
                ) : null
              })()}
            </div>
          )}

          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <Badge variant="secondary" className="text-xs">
                {getTypeBadge(item.content_type)}
              </Badge>
              <span className="text-xs text-muted-foreground">
                {new Date(item.created_at).toLocaleDateString("es-ES")}
              </span>
            </div>
            <CardTitle className="text-base leading-snug">{item.title}</CardTitle>
            {item.description && (
              <CardDescription className="line-clamp-2">
                {item.description}
              </CardDescription>
            )}
          </CardHeader>

          <CardContent className="mt-auto flex flex-col gap-2">
            {item.content_body && (
              <div className="rounded bg-muted p-3 text-sm text-muted-foreground line-clamp-4 whitespace-pre-wrap">
                {item.content_body}
              </div>
            )}
            {item.content_url && item.content_type !== "youtube" && (
              <a
                href={item.content_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                Abrir recurso
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
