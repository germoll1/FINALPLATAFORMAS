import { Router } from "express";
import * as c from "../controllers/game.controller.js";
import { find } from "../repositories/game.repository.js";
import { exists } from "../middlewares/exists.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import * as s from "../schemas/index.js";
const router = Router();
router.post("/games", validate(s.start), c.start);
router.get("/games/active", c.current);
router.get("/games", validate(s.filters, "query"), c.history);
router.get("/games/:id", exists(find), c.get);
router.post(
  "/games/:id/answer",
  validate(s.answer),
  exists(find),
  c.action("answer"),
);
router.post(
  "/games/:id/next",
  validate(s.next),
  exists(find),
  c.action("next"),
);
router.post("/games/:id/abandon", exists(find), c.action("abandon"));
router.get("/stats", c.stats);
router.get("/ranking", validate(s.ranking, "query"), c.ranking);
export default router;
