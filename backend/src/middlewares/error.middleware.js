export function fail(status, message) {
  throw Object.assign(new Error(message), { status, public: true });
}
export function errors(err, req, res, next) {
  const prisma = {
    P2002: [409, "Ya existe un registro con esos datos."],
    P2025: [404, "Recurso no encontrado."],
    P2003: [409, "Hay registros relacionados."],
    P2034: [409, "La partida cambió. Volvé a consultarla."],
  };
  if (prisma[err.code]) {
    const [status, error] = prisma[err.code];
    return res.status(status).json({ error });
  }
  if (err.public) return res.status(err.status).json({ error: err.message });
  if (err.status === 400 || err.status === 413)
    return res
      .status(err.status)
      .json({ error: "Cuerpo de petición inválido o demasiado grande." });
  console.error("Error interno", err.code || err.name);
  res.status(500).json({ error: "No se pudo completar la operación." });
}
