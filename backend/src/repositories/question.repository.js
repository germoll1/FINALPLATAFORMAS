import { db } from "../config/prisma.js";
const include = { options: { orderBy: { id: "asc" } } };
export const find = (id) => db.question.findUnique({ where: { id } });
export const all = () =>
  db.question.findMany({ include, orderBy: { id: "desc" } });
export const available = (category) =>
  db.question.findMany({ where: { category, active: true }, include });
export const categories = () =>
  db.category.findMany({
    include: { _count: { select: { questions: { where: { active: true } } } } },
  });
export function save(q, id) {
  const options = q.options.map((text, i) => ({
    text,
    correct: i === q.correct,
  }));
  const data = { ...q, options: { create: options } };
  delete data.correct;
  if (!id) return db.question.create({ data });
  return db.$transaction(async (tx) => {
    await tx.option.deleteMany({ where: { questionId: id } });
    return tx.question.update({ where: { id }, data });
  });
}
export const remove = (id) => db.question.delete({ where: { id } });
