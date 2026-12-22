import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { app } from "../src/app.js";
import { db } from "../src/config/prisma.js";
import { summary, stats } from "../src/services/game.service.js";

test("Los puntos no alteran el porcentaje de aciertos", () => {
  const result = summary([
    { answer: { correct: true, points: 5 } },
    { answer: { correct: false, points: 0 } },
    { answer: { timeout: true, correct: false, points: 0 } },
  ]);
  assert.equal(result.score, 5);
  assert.equal(result.answered, 2);
  assert.equal(stats([{ ...result, status: "completada" }]).percentage, 50);
});
test("Registro, permisos, CRUD, historial y reloj en MySQL", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  const base = "http://127.0.0.1:" + server.address().port + "/api";
  const id = randomUUID();
  const account = {
    email: id + "@example.test",
    password: randomUUID(),
    name: "Prueba " + id,
  };
  const q = {
    text: "Pregunta temporal " + id,
    options: ["Uno", "Dos", "Tres", "Cuatro"],
    category: "cine",
    points: 5,
    correct: 2,
    active: true,
  };
  let cookie = "";
  async function call(path, method = "GET", body, status = 200) {
    const r = await fetch(base + path, {
      method,
      headers: {
        Cookie: cookie,
        "Content-Type": "application/json",
        "X-Requested-With": "DesafioMental",
      },
      body: JSON.stringify(body),
    });
    if (r.headers.has("set-cookie"))
      cookie = r.headers.get("set-cookie").split(";")[0];
    const data = await r.json();
    assert.equal(r.status, status, path + " " + (data.error || r.status));
    return data;
  }
  t.after(async () => {
    server.close();
    const user = await db.user.findUnique({ where: { email: account.email } });
    if (user) {
      await db.game.deleteMany({ where: { userId: user.id } });
      await db.user.delete({ where: { id: user.id } });
    }
    await db.question.deleteMany({ where: { text: q.text } });
    await db.$disconnect();
  });
  await call("/stats", "GET", undefined, 401);
  await call("/auth/register", "POST", { ...account, role: "admin" }, 201);
  await call("/auth/register", "POST", account, 409);
  const user = await call("/auth/login", "POST", account);
  assert.equal(user.role, "usuario");
  assert.equal(cookie.split(".").length, 3);
  await call("/admin/questions", "POST", q, 403);
  await db.user.update({ where: { id: user.id }, data: { role: "admin" } });
  await call(
    "/admin/questions",
    "POST",
    { ...q, options: ["a", "b", "c"] },
    400,
  );
  await call("/admin/questions", "POST", { ...q, correct: 4 }, 400);
  const created = await call("/admin/questions", "POST", q, 201);
  const path = "/admin/questions/" + created.id;
  await call(path, "PUT", { ...q, points: 6 });
  const count = (await call("/categories")).find((c) => c.id === "cine").count;
  await call(
    "/games",
    "POST",
    { mode: "clasico", category: "cine", count: count + 1 },
    409,
  );
  let g = await call(
    "/games",
    "POST",
    { mode: "clasico", category: "cine", count },
    201,
  );
  const game = "/games/" + g.id;
  assert.equal(g.deadline - Date.parse(g.created), 15000);
  assert.equal(g.question.options.length, 4);
  assert.equal(g.question.correct, undefined);
  const rounds = await db.round.findMany({
    where: { gameId: g.id },
    orderBy: { position: "asc" },
  });
  await call(path, "DELETE");
  await call(path, "DELETE", undefined, 404);
  let expected = 0;
  for (const r of rounds) {
    const body = {
      index: r.position,
      option: r.snapshot.options.findIndex((o) => o.correct),
    };
    assert.ok(body.option >= 0, JSON.stringify(r.snapshot));
    expected += r.snapshot.points;
    g = await call(game + "/answer", "POST", body);
    assert.equal(g.score, expected);
    assert.equal((await call(game + "/answer", "POST", body)).score, expected);
    g = await call(game + "/next", "POST", { index: r.position });
  }
  assert.equal(g.status, "completada");
  assert.equal(g.correct, count);
  assert.equal((await call("/stats")).percentage, 100);
  assert.ok(
    (await call("/ranking?mode=clasico")).some((row) => row.id === user.id),
  );
  g = await call(
    "/games",
    "POST",
    { category: "cine", mode: "contrarreloj" },
    201,
  );
  assert.equal(g.deadline - Date.parse(g.created), 60000);
  await call("/games/" + g.id + "/answer", "POST", { index: 0, option: 0 });
  assert.equal(
    (await call("/games/" + g.id + "/next", "POST", { index: 0 })).deadline,
    g.deadline,
  );
  await db.game.update({
    where: { id: g.id },
    data: { deadline: new Date(Date.now() - 1000) },
  });
  const expired = await call("/games/" + g.id + "/answer", "POST", {
    index: 1,
    option: 0,
  });
  assert.equal(expired.status, "completada");
  assert.equal(expired.answered, 1);
  g = await call(
    "/games",
    "POST",
    { category: "cine", mode: "clasico", count: 1 },
    201,
  );
  await db.game.update({
    where: { id: g.id },
    data: { deadline: new Date(Date.now() - 1000) },
  });
  assert.ok((await call("/games/" + g.id)).feedback.timeout);
  await call("/games/" + g.id + "/abandon", "POST", {});
  assert.equal((await call("/games?status=abandonada")).length, 1);
  assert.equal((await call("/stats")).completed, 2);
  const previous = cookie;
  await call("/auth/logout", "POST", {});
  cookie = previous;
  await call("/auth/me", "GET", undefined, 401);
});
