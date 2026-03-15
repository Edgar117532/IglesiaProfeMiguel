import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RegistrationInvitations } from "@/components/registration-invitations"
import { BirthdayInvitations } from "@/components/birthday-invitations"
import { getInvitations, getMembersWithBirthdays, getMembers } from "@/lib/actions/admin"
import { FileText, Cake } from "lucide-react"

export default async function InvitacionesPage() {
  const [registrationInvitations, birthdayInvitations, membersWithBirthdays, allMembers] = await Promise.all([
    getInvitations("registration"),
    getInvitations("birthday"),
    getMembersWithBirthdays(),
    getMembers()
  ])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Invitaciones
        </h1>
        <p className="text-muted-foreground">
          Gestiona los formularios de invitación y felicitaciones de cumpleaños
        </p>
      </div>

      <Tabs defaultValue="registration" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="registration" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Formularios de Invitación
          </TabsTrigger>
          <TabsTrigger value="birthday" className="flex items-center gap-2">
            <Cake className="h-4 w-4" />
            Cumpleaños
          </TabsTrigger>
        </TabsList>

        <TabsContent value="registration" className="mt-6">
          <RegistrationInvitations invitations={registrationInvitations} />
        </TabsContent>

        <TabsContent value="birthday" className="mt-6">
          <BirthdayInvitations 
            invitations={birthdayInvitations} 
            members={membersWithBirthdays}
            allMembers={allMembers}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}
