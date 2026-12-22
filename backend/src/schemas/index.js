import { z } from "zod";
const category = z.enum(["geografia", "musica", "cine", "filosofia"]);
const mode = z.enum(["clasico", "contrarreloj"]);
export const login = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z
    .string()
    .min(8)
    .refine((p) => Buffer.byteLength(p) <= 72, "Máximo 72 bytes"),
});
export const register = login.extend({
  name: z.string().trim().min(1).max(80),
});
export const questionSchema = z
  .object({
    category,
    text: z.string().trim().min(5).max(500),
    points: z.number().int().min(1).max(100),
    options: z
      .array(z.string().trim().min(1).max(250))
      .length(4)
      .refine(
        (a) => new Set(a.map((s) => s.toLowerCase())).size === 4,
        "Se necesitan cuatro opciones distintas",
      ),
    correct: z.number().int().min(0).max(3),
    active: z.boolean(),
  })
  .strict();
export const start = z
  .object({ category, mode, count: z.number().int().positive().optional() })
  .refine(
    (v) => v.mode !== "clasico" || v.count !== undefined,
    "Falta la cantidad",
  );
export const next = z.object({ index: z.number().int().nonnegative() });
export const answer = next.extend({ option: z.number().int().min(0).max(3) });
export const importBody = z.object({
  category: z.enum(["geografia", "musica", "cine"]),
});
export const ranking = z.object({ mode: mode.default("contrarreloj") });
export const filters = z.object({
  category: category.optional(),
  mode: mode.optional(),
  status: z.enum(["activa", "abandonada", "completada"]).optional(),
  from: z.iso.datetime().optional(),
  to: z.iso.datetime().optional(),
});
