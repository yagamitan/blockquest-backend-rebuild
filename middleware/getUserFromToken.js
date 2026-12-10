import { getUserById } from "#db/queries/users";
import { verifyToken } from "#utils/jwt";

/** Attaches the user to the request if a valid token is provided */
export default async function getUserFromToken(req, res, next) {
  const authorization = req.get("authorization");
  if (!authorization || !authorization.startsWith("Bearer ")) return next();

  const token = authorization.split(" ")[1];
  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    // Public routes should still work when a browser sends an old token.
    req.user = null;
    return next();
  }

  try {
    req.user = await getUserById(payload.id);
    next();
  } catch (error) {
    next(error);
  }
}
