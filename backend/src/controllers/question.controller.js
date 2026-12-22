import * as service from "../services/question.service.js";
import { importQuestions } from "../services/trivia.service.js";
export async function categories(req, res) {
  res.json(await service.categories());
}
export async function list(req, res) {
  res.json(await service.list());
}
export async function create(req, res) {
  const q = await service.save(req.body);
  res.status(201).json({ id: q.id, message: "Pregunta creada." });
}
export async function update(req, res) {
  await service.save(req.body, req.resource.id);
  res.json({ message: "Pregunta actualizada." });
}
export async function remove(req, res) {
  await service.remove(req.resource.id);
  res.json({ message: "Pregunta eliminada." });
}
export async function importBank(req, res) {
  const n = await importQuestions(req.body.category);
  res.status(201).json({ message: "Preguntas nuevas en borrador: " + n });
}
