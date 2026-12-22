import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import * as controller from "../controllers/auth.controller.js";
import { me } from "../controllers/user.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { login, register } from "../schemas/index.js";
const router = Router();
const limit = rateLimit({
  limit: 30,
  windowMs: 900000,
  message: { error: "Demasiados intentos. Esperá 15 minutos." },
});
router.post("/register", limit, validate(register), controller.register);
router.post("/login", limit, validate(login), controller.login);
router.get("/me", authenticate, me);
router.post("/logout", authenticate, controller.logout);
export default router;
