import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Church, Heart, BookOpen, Users } from "lucide-react"

export default function AcercaPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <Church className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Acerca de Nosotros</h1>
          <p className="text-muted-foreground">Conoce más sobre nuestra comunidad de fe</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Church className="h-5 w-5 text-primary" />
              Nuestra Iglesia
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed">
              Somos una comunidad de fe comprometida con el crecimiento espiritual, 
              la adoración genuina y el servicio a los demás. Creemos en el poder transformador 
              de la Palabra de Dios y en la importancia de la comunión entre hermanos.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5 text-primary" />
              Nuestra Misión
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed">
              Llevar el mensaje de esperanza y amor a cada persona, formando discípulos 
              comprometidos que impacten positivamente su entorno y la sociedad.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              Nuestra Visión
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed">
              Ser una iglesia que refleja el carácter de Cristo, donde cada miembro 
              desarrolle sus dones y talentos para la gloria de Dios y la edificación del cuerpo.
            </p>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Nuestros Valores
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-3 md:grid-cols-2">
              {[
                "Fe fundamentada en la Biblia",
                "Adoración sincera y apasionada",
                "Comunión y hermandad genuina",
                "Servicio al prójimo",
                "Integridad en todas las áreas",
                "Crecimiento continuo",
              ].map((value) => (
                <li key={value} className="flex items-center gap-2 text-muted-foreground">
                  <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                  {value}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
