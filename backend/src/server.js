import { app } from "./app.js";
import { db } from "./config/prisma.js";
const port = Number(process.env.PORT) || 3001;
try {
  await db.$connect();
  app.listen(port, "127.0.0.1", () =>
    console.log("Desafío Mental disponible en http://127.0.0.1:" + port),
  );
} catch {
  console.error(
    "No se pudo conectar a MySQL. Revisar el servidor y DATABASE_URL.",
  );
  process.exitCode = 1;
}
