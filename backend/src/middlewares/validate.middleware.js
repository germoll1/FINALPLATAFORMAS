import { fail } from "./error.middleware.js";
export function validate(schema, source = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const field = result.error.issues[0].path[0];
      const messages = {
        email: "Ingresá un correo válido.",
        password:
          "La contraseña requiere al menos 8 caracteres y hasta 72 bytes.",
        options: "Ingresá cuatro opciones diferentes.",
        points: "El puntaje debe ser un entero de 1 a 100.",
        correct: "Marcá una sola opción correcta.",
        text: "El enunciado debe tener entre 5 y 500 caracteres.",
      };
      fail(400, messages[field] || "Revisá los datos enviados.");
    }
    if (source === "body") req.body = result.data;
    else req.filters = result.data;
    next();
  };
}
