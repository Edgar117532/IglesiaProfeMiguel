import { neon } from "@neondatabase/serverless"

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL no esta configurada. Crea un archivo .env.local en la raiz del proyecto con:\n\n" +
    "DATABASE_URL=postgresql://tu_usuario:tu_password@tu_host.neon.tech/tu_base_de_datos?sslmode=require\n" +
    "JWT_SECRET=una_clave_secreta_larga\n"
  )
}

const sql = neon(process.env.DATABASE_URL)

export default sql
