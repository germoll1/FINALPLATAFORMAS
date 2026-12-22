import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import * as users from "../repositories/user.repository.js";
import { fail } from "../middlewares/error.middleware.js";

function publicUser({ id, name, email, role }) {
  return { id, name, email, role };
}
export async function register({ name, email, password }) {
  await users.createUser({
    name,
    email,
    password: await bcrypt.hash(password, 12),
  });
}
export async function login({ email, password }) {
  const user = await users.findByEmail(email);
  if (!user || !(await bcrypt.compare(password, user.password)))
    fail(401, "Correo o contraseña incorrectos.");
  const id = randomUUID();
  const token = jwt.sign(
    { sub: String(user.id), jti: id },
    process.env.JWT_SECRET,
    { expiresIn: "7d", algorithm: "HS256" },
  );
  await users.createSession({
    id,
    userId: user.id,
    expires: new Date(Date.now() + 7 * 86400000),
  });
  return { token, user: publicUser(user) };
}
export async function identify(token) {
  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch {
    fail(401, "Iniciá sesión para continuar.");
  }
  const session = await users.findSession(payload.jti);
  if (
    !session ||
    String(session.userId) !== payload.sub ||
    session.expires <= new Date()
  )
    fail(401, "La sesión venció.");
  return { user: publicUser(session.user), sessionId: session.id };
}
export const logout = users.removeSession;
