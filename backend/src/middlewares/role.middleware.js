import { fail } from "./error.middleware.js";
export function requireAdmin(req, res, next) {
  if (req.user.role !== "admin")
    fail(403, "Solo el administrador puede realizar esta operación.");
  next();
}
