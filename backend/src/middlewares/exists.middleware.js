import { fail } from "./error.middleware.js";
export function exists(find) {
  return async (req, res, next) => {
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647)
      fail(404, "Recurso no encontrado.");
    const resource = await find(id, req.user.id);
    if (!resource) fail(404, "Recurso no encontrado.");
    req.resource = resource;
    next();
  };
}
