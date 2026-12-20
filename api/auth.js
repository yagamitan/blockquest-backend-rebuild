import express from "express";
import { consumeLoginCode, getOrCreateOAuthUser, issueLoginCode } from "#db/queries/oauth";
import { createToken } from "#utils/jwt";
import {
  clearOAuthCookie, getProviderSubject, providerEnabled, startOAuth, verifyState,
} from "#utils/oauth";

const router = express.Router();
const providers = ["google", "facebook", "apple", "github", "discord"];

router.get("/providers", (req, res) => {
  res.send(Object.fromEntries(providers.map((provider) => [provider, providerEnabled(provider)])));
});

router.post("/exchange", async (req, res, next) => {
  const { code } = req.body ?? {};
  if (typeof code !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(code)) {
    return res.status(400).send("Invalid login code.");
  }
  try {
    const userId = await consumeLoginCode(code);
    if (!userId) return res.status(401).send("Login code expired.");
    res.send(createToken({ id: userId }));
  } catch (error) { next(error); }
});

router.get("/:provider", (req, res) => {
  const { provider } = req.params;
  if (!providerEnabled(provider)) return res.status(503).send("This sign-in provider is not configured.");
  try {
    res.redirect(startOAuth(provider, req.query.returnTo, res));
  } catch {
    res.status(400).send("Invalid sign-in request.");
  }
});

async function callback(req, res) {
  const { provider } = req.params;
  if (!providerEnabled(provider)) return res.status(503).send("Provider unavailable.");
  const params = req.method === "POST" ? req.body : req.query;
  let state;
  try {
    state = verifyState(req, provider, params?.state);
  } catch {
    clearOAuthCookie(res);
    return res.status(400).send("Sign-in session expired. Please start again.");
  }
  clearOAuthCookie(res);
  try {
    if (provider === "discord" && params.iss !== "https://discord.com") throw new Error("Invalid issuer.");
    if (typeof params.code !== "string" || params.error) throw new Error("Sign-in cancelled.");
    const subject = await getProviderSubject(provider, params.code, state.nonce);
    const userId = await getOrCreateOAuthUser(provider, subject);
    const code = await issueLoginCode(userId);
    res.redirect(303, `${state.origin}/auth/callback#code=${code}`);
  } catch {
    res.redirect(303, `${state.origin}/auth/callback#error=1`);
  }
}

router.get("/:provider/callback", callback);
router.post("/:provider/callback", callback);
export default router;
