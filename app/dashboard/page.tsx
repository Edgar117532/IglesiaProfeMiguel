import { getSession } from "@/lib/auth"
import sql from "@/lib/db"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Music, BookOpen, FolderOpen } from "lucide-react"
import Link from "next/link"

export default async function DashboardPage() {
  const session = await getSession()
  if (!session) return null

  const memberRows = await sql`
    SELECT first_name, last_name FROM members WHERE user_id = ${session.userId}
  `
  const member = memberRows[0]

  const alabanzas = await sql`SELECT COUNT(*) as count FROM content WHERE category = 'alabanzas'`
  const predicaciones = await sql`SELECT COUNT(*) as count FROM content WHERE category = 'predicaciones'`
  const material = await sql`SELECT COUNT(*) as count FROM content WHERE category = 'material'`

  const sections = [
    {
      title: "Alabanzas",
      count: Number(alabanzas[0].count),
      href: "/dashboard/alabanzas",
      icon: Music,
      description: "Canciones y letras de adoración",
    },
    {
      title: "Predicaciones",
      count: Number(predicaciones[0].count),
      href: "/dashboard/predicaciones",
      icon: BookOpen,
      description: "Mensajes y enseñanzas",
    },
    {
      title: "Material",
      count: Number(material[0].count),
      href: "/dashboard/material",
      icon: FolderOpen,
      description: "Recursos de estudio",
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground text-balance">
          {member ? `Bienvenido, ${member.first_name}` : "Bienvenido"}
        </h1>
        <p className="text-muted-foreground">
          Explora los recursos disponibles para tu crecimiento espiritual
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {sections.map((section) => (
          <Link key={section.href} href={section.href}>
            <Card className="transition-colors hover:bg-accent/50 cursor-pointer h-full">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {section.title}
                </CardTitle>
                <section.icon className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-foreground">{section.count}</div>
                <p className="text-xs text-muted-foreground">{section.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
