import * as questions from "../repositories/question.repository.js";
export async function list() {
  const rows = await questions.all();
  return rows.map((q) => ({
    ...q,
    correct: q.options.findIndex((o) => o.correct),
    options: q.options.map((o) => o.text),
  }));
}
export async function categories() {
  const rows = await questions.categories();
  return rows.map((c) => ({ id: c.id, count: c._count.questions }));
}
export const save = questions.save;
export const remove = questions.remove;
