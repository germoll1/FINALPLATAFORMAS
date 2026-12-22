import { randomInt } from "node:crypto";
import * as games from "../repositories/game.repository.js";
import { available } from "../repositories/question.repository.js";
import { fail } from "../middlewares/error.middleware.js";

// Los puntos dependen de la pregunta. Cada acierto cuenta una sola vez.
export function summary(rounds) {
  let score = 0,
    correct = 0,
    answered = 0,
    streak = 0,
    bestStreak = 0;
  for (const { answer } of rounds) {
    if (!answer) continue;
    if (!answer.timeout) answered++;
    if (answer.correct) {
      score += answer.points;
      correct++;
      streak++;
      bestStreak = Math.max(bestStreak, streak);
    } else streak = 0;
  }
  return { score, correct, answered, streak, bestStreak };
}
export function view(g) {
  if (!g) return null;
  const {
    id,
    mode,
    category,
    created,
    finished,
    reason,
    status,
    index,
    deadline,
    rounds,
  } = g;
  const { snapshot: q, answer } = rounds[index];
  // La clave correcta nunca viaja antes de responder o agotar el tiempo.
  const question =
    status === "activa"
      ? {
          text: q.text,
          points: q.points,
          source: q.source,
          options: q.options.map((o) => o.text),
        }
      : null;
  const feedback = answer
    ? {
        selected: answer.selected,
        correct: answer.correct,
        timeout: answer.timeout,
        correctIndex: q.options.findIndex((o) => o.correct),
      }
    : null;
  return {
    id,
    mode,
    category,
    created,
    finished,
    reason,
    status,
    index,
    deadline: deadline.getTime(),
    serverNow: Date.now(),
    question,
    feedback,
    total: rounds.length,
    ...summary(rounds),
  };
}
export async function start(userId, { category, mode, count }) {
  await games.expireRounds();
  if (await games.active(userId))
    fail(409, "Ya tenés una partida en curso. Retomala desde el menú.");
  let questions = await available(category);
  if (!questions.length || (mode === "clasico" && count > questions.length))
    fail(409, "No hay suficientes preguntas en la categoría.");
  for (let i = questions.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [questions[i], questions[j]] = [questions[j], questions[i]];
  }
  if (mode === "clasico") questions = questions.slice(0, count);
  const created = new Date();
  const deadline = new Date(
    created.getTime() + (mode === "clasico" ? 15000 : 60000),
  );
  const rounds = questions.map((q, position) => ({
    questionId: q.id,
    position,
    snapshot: q,
  }));
  return games.create({
    userId,
    activeUser: userId,
    mode,
    category,
    created,
    deadline,
    rounds: { create: rounds },
  });
}
function close(g, reason, status = "completada") {
  return games.update(g, {
    status,
    reason,
    finished: new Date(),
    activeUser: null,
  });
}
export async function refresh(g) {
  if (!g || g.status !== "activa" || g.deadline.getTime() > Date.now())
    return g;
  if (g.mode === "contrarreloj") return close(g, "Se terminó el minuto.");
  const round = g.rounds[g.index];
  if (round.answer) return g;
  return games.record(g, round, {
    selected: null,
    timeout: true,
    correct: false,
    points: 0,
  });
}
export async function act(game, path, body) {
  const g = await refresh(game);
  if (g.status !== "activa") return g;
  if (path === "abandon")
    return close(g, "Abandonaste la partida.", "abandonada");
  if (g.index !== body.index)
    fail(409, "La pregunta ya cambió. Actualizá la partida.");
  const round = g.rounds[g.index];
  if (path === "answer") {
    if (round.answer) return g;
    const correct = round.snapshot.options[body.option].correct;
    return games.record(g, round, {
      selected: body.option,
      correct,
      timeout: false,
      points: correct ? round.snapshot.points : 0,
    });
  }
  if (!round.answer) fail(409, "Todavía falta responder.");
  if (g.index === g.rounds.length - 1)
    return close(g, "Se completaron las preguntas de la ronda.");
  const data = { index: g.index + 1 };
  if (g.mode === "clasico") data.deadline = new Date(Date.now() + 15000);
  return games.update(g, data);
}
export async function active(userId) {
  return refresh(await games.active(userId));
}
export async function history(
  userId,
  { category, mode, status, from, to } = {},
) {
  await games.expireRounds();
  const created = {
    gte: from ? new Date(from) : undefined,
    lte: to ? new Date(to) : undefined,
  };
  const rows = await games.list({ userId, category, mode, status, created });
  return rows.map(view);
}
export function stats(rows) {
  const complete = rows.filter((g) => g.status === "completada");
  const answered = complete.reduce((n, g) => n + g.answered, 0);
  const correct = complete.reduce((n, g) => n + g.correct, 0);
  return {
    completed: complete.length,
    answered,
    percentage: answered ? (100 * correct) / answered : 0,
    maxScore: Math.max(0, ...complete.map((g) => g.score)),
    bestStreak: Math.max(0, ...complete.map((g) => g.bestStreak)),
  };
}
export async function ranking(mode) {
  await games.expireRounds();
  const rows = await games.list({ mode, status: "completada" });
  const groups = new Map();
  for (const g of rows) {
    if (!groups.has(g.userId))
      groups.set(g.userId, { id: g.userId, name: g.user.name, games: [] });
    groups.get(g.userId).games.push(view(g));
  }
  return [...groups.values()]
    .map(({ id, name, games }) => ({ id, name, ...stats(games) }))
    .sort(
      (a, b) =>
        b.maxScore - a.maxScore ||
        b.percentage - a.percentage ||
        a.name.localeCompare(b.name),
    );
}
