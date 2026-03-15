import { getMembersStats } from "@/lib/actions/admin"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, UserCheck, HandCoins, Mail } from "lucide-react"

export default async function AdminPage() {
  const stats = await getMembersStats()

  const cards = [
    {
      title: "Total Miembros",
      value: stats.total,
      icon: Users,
      description: "Miembros registrados",
    },
    {
      title: "Activos",
      value: stats.active,
      icon: UserCheck,
      description: "Miembros activos",
    },
    {
      title: "Diezmadores",
      value: stats.tithers,
      icon: HandCoins,
      description: "Miembros que diezman",
    },
    {
      title: "Invitaciones Pendientes",
      value: stats.pendingInvitations,
      icon: Mail,
      description: "Esperando registro",
    },
  ]

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Panel de Administración
        </h1>
        <p className="text-muted-foreground">
          Resumen general de tu comunidad
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <card.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{card.value}</div>
              <p className="text-xs text-muted-foreground">{card.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
