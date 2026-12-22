import { identify } from "../services/auth.service.js";
export async function authenticate(req, res, next) {
  const { user, sessionId } = await identify(req.cookies.session);
  req.user = user;
  req.sessionId = sessionId;
  next();
}
