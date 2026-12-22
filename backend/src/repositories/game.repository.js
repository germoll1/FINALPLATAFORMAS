import { db } from "../config/prisma.js";
const details = {
  rounds: { orderBy: { position: "asc" }, include: { answer: true } },
};
export const find = (id, userId) =>
  db.game.findFirst({ where: { id, userId }, include: details });
export const active = (userId) =>
  db.game.findUnique({ where: { activeUser: userId }, include: details });
export const create = (data) => db.game.create({ data, include: details });
export const list = (where) =>
  db.game.findMany({
    where,
    orderBy: { created: "desc" },
    include: { ...details, user: { select: { name: true } } },
  });
// Al cerrar o avanzar, la condición evita aplicar dos veces un clic atrasado.
export async function update(g, data) {
  await db.game.updateMany({
    where: { id: g.id, index: g.index, status: "activa" },
    data,
  });
  return find(g.id, g.userId);
}
export async function record(g, round, data) {
  await db.$transaction(async (tx) => {
    const locked = await tx.game.updateMany({
      where: { id: g.id, status: "activa", index: g.index },
      data: { index: g.index },
    });
    if (!locked.count) return;
    // La opción puede haber sido reemplazada por un administrador.
    const oldId = round.snapshot.options[data.selected]?.id;
    const option = oldId
      ? await tx.option.findUnique({ where: { id: oldId } })
      : null;
    await tx.answer.upsert({
      where: { roundId: round.id },
      update: {},
      create: { ...data, roundId: round.id, optionId: option?.id ?? null },
    });
  });
  return find(g.id, g.userId);
}
export const expireRounds = () =>
  db.game.updateMany({
    where: {
      mode: "contrarreloj",
      status: "activa",
      deadline: { lte: new Date() },
    },
    data: {
      status: "completada",
      activeUser: null,
      finished: new Date(),
      reason: "Se terminó el minuto.",
    },
  });
