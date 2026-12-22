import * as auth from "../services/auth.service.js";
const cookie = {
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.COOKIE_SECURE === "true",
  path: "/",
};
export async function register(req, res) {
  await auth.register(req.body);
  res
    .status(201)
    .json({ message: "Registro exitoso. Ya podés iniciar sesión." });
}
export async function login(req, res) {
  const { token, user } = await auth.login(req.body);
  res.cookie("session", token, { ...cookie, maxAge: 7 * 86400000 }).json(user);
}
export async function logout(req, res) {
  await auth.logout(req.sessionId);
  res.clearCookie("session", cookie).json({ message: "Sesión cerrada." });
}
