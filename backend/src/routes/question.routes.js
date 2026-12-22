import { Router } from "express";
import * as c from "../controllers/question.controller.js";
import { find } from "../repositories/question.repository.js";
import { exists } from "../middlewares/exists.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { requireAdmin } from "../middlewares/role.middleware.js";
import { questionSchema, importBody } from "../schemas/index.js";
const router = Router();
router.get("/categories", c.categories);
router.use("/admin", requireAdmin);
router.get("/admin/questions", c.list);
router.post("/admin/questions", validate(questionSchema), c.create);
router.put(
  "/admin/questions/:id",
  exists(find),
  validate(questionSchema),
  c.update,
);
router.delete("/admin/questions/:id", exists(find), c.remove);
router.post("/admin/import", validate(importBody), c.importBank);
export default router;
