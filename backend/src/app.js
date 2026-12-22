import "dotenv/config";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { fileURLToPath } from "node:url";
import auth from "./routes/auth.routes.js";
import games from "./routes/game.routes.js";
import questions from "./routes/question.routes.js";
import { authenticate } from "./middlewares/auth.middleware.js";
import { errors, fail } from "./middlewares/error.middleware.js";
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)
  throw Error("Configurar JWT_SECRET en backend/.env.");
export const app = express();
app.use(helmet());
app.use(express.json({ limit: "50kb" }));
app.use(cookieParser());
const origins = process.env.ALLOWED_ORIGINS.split(",");
app.use("/api", cors({ origin: origins, credentials: true }));
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store");
  if (req.headers.origin && !origins.includes(req.headers.origin))
    fail(403, "Origen no permitido.");
  if (req.method !== "GET" && req.get("X-Requested-With") !== "DesafioMental")
    fail(403, "Petición no autorizada.");
  next();
});
app.use("/api/auth", auth);
app.use("/api", authenticate, games, questions);
app.use("/api", () => fail(404, "Recurso no encontrado."));
const dist = fileURLToPath(new URL("../../frontend/dist/", import.meta.url));
app.use(express.static(dist));
app.get("/{*path}", (req, res) => res.sendFile(dist + "index.html"));
app.use(errors);
