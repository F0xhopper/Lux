import path from "node:path"
import { defineConfig } from "prisma/config"

export default defineConfig({
  earlyAccess: true,
  schema: path.join("prisma", "schema.prisma"),
  migrate: {
    async adapter(env: Record<string, string | undefined>) {
      const { PrismaLibSQL } = await import("@prisma/adapter-libsql")
      const { createClient } = await import("@libsql/client")
      const url = env.DATABASE_URL ?? "file:./dev.db"
      const client = createClient({ url })
      return new PrismaLibSQL(client)
    },
  },
})
