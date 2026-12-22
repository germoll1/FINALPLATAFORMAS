import { db } from "../config/prisma.js";
export const findByEmail = (email) => db.user.findUnique({ where: { email } });
export const createUser = (data) => db.user.create({ data });
export const createSession = (data) => db.session.create({ data });
export const findSession = (id) =>
  db.session.findUnique({ where: { id }, include: { user: true } });
export const removeSession = (id) => db.session.deleteMany({ where: { id } });
