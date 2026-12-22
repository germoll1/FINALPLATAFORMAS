import { db } from "../src/config/prisma.js";
import { readFileSync } from "node:fs";
import bcrypt from "bcrypt";
import { questionSchema } from "../src/schemas/index.js";
const bank = JSON.parse(
  readFileSync(new URL("../data/preguntas.json", import.meta.url), "utf8"),
);
const email = process.env.ADMIN_EMAIL.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
try {
  const existing = await db.user.findUnique({ where: { email } });
  if (existing && existing.role !== "admin")
    throw Error("El correo ya pertenece a un usuario común.");
  if (!existing) {
    if (!password || password.length < 12)
      throw Error("Configurar ADMIN_PASSWORD de al menos 12 caracteres.");
    await db.user.create({
      data: {
        name: process.env.ADMIN_NAME || "Administrador",
        email,
        password: await bcrypt.hash(password, 12),
        role: "admin",
      },
    });
  }
  for (const id of new Set(bank.map((q) => q.category)))
    await db.category.upsert({ where: { id }, create: { id }, update: {} });
  if ((await db.question.count()) === 0) {
    const rows = bank.map((item) => {
      const q = questionSchema.parse({ ...item, active: true });
      return db.question.create({
        data: {
          category: q.category,
          text: q.text,
          points: q.points,
          options: {
            create: q.options.map((text, i) => ({
              text,
              correct: i === q.correct,
            })),
          },
        },
      });
    });
    await db.$transaction(rows);
  }
  console.log(
    "Administrador y banco disponibles. Preguntas:",
    await db.question.count(),
  );
} finally {
  await db.$disconnect();
}
