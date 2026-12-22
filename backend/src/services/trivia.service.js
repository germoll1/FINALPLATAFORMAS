import he from "he";
import { randomInt } from "node:crypto";
import { questionSchema } from "../schemas/index.js";
import { save } from "../repositories/question.repository.js";
import { fail } from "../middlewares/error.middleware.js";
const codes = { geografia: 22, musica: 12, cine: 11 };
let last = 0;
export async function importQuestions(category) {
  if (Date.now() - last < 5500)
    fail(429, "Esperá unos segundos antes de importar otra vez.");
  last = Date.now();
  const url = new URL(process.env.TRIVIA_API_URL);
  url.search = new URLSearchParams({
    category: codes[category],
    amount: 10,
    type: "multiple",
  });
  let data;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw Error();
    data = await response.json();
    if (data.response_code !== 0 || !Array.isArray(data.results)) throw Error();
  } catch {
    fail(502, "No se pudo importar. El banco local sigue disponible.");
  }
  let count = 0;
  for (const q of data.results) {
    if (!Array.isArray(q.incorrect_answers) || q.incorrect_answers.length !== 3)
      continue;
    const correct = randomInt(4);
    const options = q.incorrect_answers.map((s) => he.decode(s));
    options.splice(correct, 0, he.decode(q.correct_answer));
    const parsed = questionSchema.safeParse({
      category,
      text: he.decode(q.question),
      options,
      correct,
      points: 1,
      active: false,
    });
    if (!parsed.success) continue;
    try {
      await save({ ...parsed.data, source: "Open Trivia DB · CC BY-SA 4.0" });
      count++;
    } catch (e) {
      if (e.code !== "P2002") throw e;
    }
  }
  return count;
}
