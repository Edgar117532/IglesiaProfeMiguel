import { getMembers } from "@/lib/actions/admin"
import { MembersTable } from "@/components/members-table"

export default async function MembersPage() {
  const members = await getMembers()

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Miembros
        </h1>
        <p className="text-muted-foreground">
          Gestiona los miembros de tu comunidad
        </p>
      </div>

      <MembersTable members={members} />
    </div>
  )
}
