import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Church, Music, BookOpen, FolderOpen, Users, ArrowRight } from "lucide-react"

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b bg-card">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Church className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-semibold text-foreground">Mi Iglesia</span>
        </Link>
        <nav className="flex items-center gap-3">
          <Button variant="ghost" asChild>
            <Link href="/login">Iniciar Sesión</Link>
          </Button>
          <Button asChild>
            <Link href="/register">Registrarse</Link>
          </Button>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative flex flex-col items-center justify-center gap-6 px-6 py-24 text-center md:py-32">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-10"
          style={{ backgroundImage: "url('/images/hero-church.jpg')" }}
          aria-hidden="true"
        />
        <div className="relative z-10 flex max-w-3xl flex-col items-center gap-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary">
            <Church className="h-8 w-8 text-primary-foreground" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl text-balance">
            Bienvenido a nuestra comunidad de fe
          </h1>
          <p className="max-w-xl text-lg text-muted-foreground text-pretty leading-relaxed">
            Un espacio donde crecemos juntos en la fe, la adoración y el servicio. 
            Accede a alabanzas, predicaciones y materiales de estudio para tu vida espiritual.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button size="lg" asChild className="gap-2">
              <Link href="/login">
                Ingresar a la plataforma
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t bg-card px-6 py-16 md:py-24">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground text-balance">
              Todo lo que necesitas para crecer
            </h2>
            <p className="mt-2 text-muted-foreground text-pretty">
              Recursos espirituales disponibles para ti en un solo lugar
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Music,
                title: "Alabanzas",
                description: "Canciones de adoración con letras y videos para tu tiempo devocional",
              },
              {
                icon: BookOpen,
                title: "Predicaciones",
                description: "Mensajes y enseñanzas bíblicas para fortalecer tu fe",
              },
              {
                icon: FolderOpen,
                title: "Material",
                description: "Recursos de estudio, guías y documentos para profundizar",
              },
              {
                icon: Users,
                title: "Comunidad",
                description: "Conecta con los miembros de tu iglesia en un espacio seguro",
              },
            ].map((feature) => (
              <Card key={feature.title} className="text-center">
                <CardContent className="flex flex-col items-center gap-3 pt-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t px-6 py-8 text-center">
        <p className="text-sm text-muted-foreground">
          Mi Iglesia - Plataforma de la Comunidad de Fe
        </p>
      </footer>
    </div>
  )
}
