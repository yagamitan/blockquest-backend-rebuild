import { randomBytes, createPublicKey, timingSafeEqual } from "node:crypto";
import jwt from "jsonwebtoken";

const providers = ["google", "facebook", "apple", "github", "discord"];
const keyCache = new Map();
const secret = () => process.env.JWT_SECRET;
const baseUrl = () => (process.env.OAUTH_BASE_URL || `http://localhost:${process.env.PORT || 3000}`).replace(/\/$/, "");
const callbackUrl = (provider) => `${baseUrl()}/auth/${provider}/callback`;

export function providerEnabled(provider) {
  if (!providers.includes(provider) || !secret()) return false;
  if (process.env.NODE_ENV === "production" && !process.env.OAUTH_BASE_URL?.startsWith("https://")) return false;
  if (provider === "github") return Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);
  if (provider === "discord") return Boolean(process.env.DISCORD_CLIENT_ID && process.env.DISCORD_CLIENT_SECRET);
  if (provider === "google") return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  if (provider === "facebook") return Boolean(process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET);
  return Boolean(baseUrl().startsWith("https://") && process.env.APPLE_CLIENT_ID &&
    process.env.APPLE_TEAM_ID && process.env.APPLE_KEY_ID && process.env.APPLE_PRIVATE_KEY);
}

function safeOrigin(value) {
  try {
    const url = new URL(value);
    const configured = (process.env.CORS_ORIGIN || "").split(",").map((part) => part.trim());
    const local = /^http:\/\/(localhost|127\.0\.0\.1):517[0-9]$/.test(url.origin);
    const netlify = /^https:\/\/(?:[a-z0-9-]+--)?blockquest-frontend-rebuild\.netlify\.app$/.test(url.origin);
    if (local || netlify || url.origin === "https://blockquest-nexus.netlify.app" || configured.includes(url.origin)) return url.origin;
  } catch { /* Reject invalid origins. */ }
  throw new Error("Invalid return origin.");
}

export function startOAuth(provider, returnTo, res) {
  const origin = safeOrigin(returnTo);
  const state = randomBytes(32).toString("base64url");
  const nonce = randomBytes(32).toString("base64url");
  const cookie = jwt.sign({ provider, state, nonce, origin }, secret(), {
    algorithm: "HS256", audience: "blockquest-oauth", expiresIn: "10m",
  });
  const secure = baseUrl().startsWith("https://");
  res.cookie("bq_oauth", cookie, {
    httpOnly: true, secure, sameSite: provider === "apple" ? "none" : "lax",
    path: "/auth", maxAge: 600000,
  });
  let url;
  if (provider === "google") {
    url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    url.search = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID, redirect_uri: callbackUrl(provider),
      response_type: "code", scope: "openid profile email", state, nonce,
    }).toString();
  } else if (provider === "github" || provider === "discord") {
    const github = provider === "github";
    url = new URL(github ? "https://github.com/login/oauth/authorize" : "https://discord.com/oauth2/authorize");
    url.search = new URLSearchParams({
      client_id: github ? process.env.GITHUB_CLIENT_ID : process.env.DISCORD_CLIENT_ID,
      redirect_uri: callbackUrl(provider), response_type: "code", state,
      scope: github ? "read:user" : "identify",
    }).toString();
  } else if (provider === "facebook") {
    const version = process.env.FACEBOOK_GRAPH_VERSION || "v23.0";
    if (!/^v\d+\.\d+$/.test(version)) throw new Error("Invalid Facebook API version.");
    url = new URL(`https://www.facebook.com/${version}/dialog/oauth`);
    url.search = new URLSearchParams({
      client_id: process.env.FACEBOOK_APP_ID, redirect_uri: callbackUrl(provider),
      response_type: "code", state,
    }).toString();
  } else {
    url = new URL("https://appleid.apple.com/auth/authorize");
    url.search = new URLSearchParams({
      client_id: process.env.APPLE_CLIENT_ID, redirect_uri: callbackUrl(provider),
      response_type: "code", response_mode: "form_post", scope: "name email", state, nonce,
    }).toString();
  }
  return url.toString();
}

export function verifyState(req, provider, state) {
  const cookie = (req.headers.cookie || "").split(";").map((part) => part.trim())
    .find((part) => part.startsWith("bq_oauth="))?.slice("bq_oauth=".length);
  if (!cookie || typeof state !== "string") throw new Error("Invalid login state.");
  const payload = jwt.verify(decodeURIComponent(cookie), secret(), {
    algorithms: ["HS256"], audience: "blockquest-oauth",
  });
  const expected = Buffer.from(payload.state);
  const actual = Buffer.from(state);
  if (payload.provider !== provider || actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    throw new Error("Invalid login state.");
  }
  safeOrigin(payload.origin);
  return payload;
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error("Provider request failed.");
  return response.json();
}

async function verifyIdentityToken(token, { keysUrl, issuer, audience, nonce }) {
  const header = jwt.decode(token, { complete: true })?.header;
  if (!header?.kid || header.alg !== "RS256") throw new Error("Invalid identity token.");
  let cached = keyCache.get(keysUrl);
  if (!cached || cached.expires < Date.now() || !cached.keys.some((key) => key.kid === header.kid)) {
    const { keys } = await requestJson(keysUrl);
    cached = { keys, expires: Date.now() + 600000 };
    keyCache.set(keysUrl, cached);
  }
  const jwk = cached.keys.find((key) => key.kid === header.kid && key.kty === "RSA");
  if (!jwk) throw new Error("Unknown signing key.");
  const publicKey = createPublicKey({ key: jwk, format: "jwk" });
  const payload = jwt.verify(token, publicKey, { algorithms: ["RS256"], issuer, audience });
  if (!payload.sub || payload.nonce !== nonce) throw new Error("Invalid identity claims.");
  return String(payload.sub);
}

export async function getProviderSubject(provider, code, nonce) {
  const form = { grant_type: "authorization_code", code, redirect_uri: callbackUrl(provider) };
  let endpoint;
  if (provider === "github" || provider === "discord") {
    const github = provider === "github";
    endpoint = github ? "https://github.com/login/oauth/access_token" : "https://discord.com/api/oauth2/token";
    Object.assign(form, {
      client_id: github ? process.env.GITHUB_CLIENT_ID : process.env.DISCORD_CLIENT_ID,
      client_secret: github ? process.env.GITHUB_CLIENT_SECRET : process.env.DISCORD_CLIENT_SECRET,
    });
  } else if (provider === "google") {
    endpoint = "https://oauth2.googleapis.com/token";
    Object.assign(form, { client_id: process.env.GOOGLE_CLIENT_ID, client_secret: process.env.GOOGLE_CLIENT_SECRET });
  } else if (provider === "apple") {
    endpoint = "https://appleid.apple.com/auth/token";
    const clientSecret = jwt.sign({}, process.env.APPLE_PRIVATE_KEY.replace(/\\n/g, "\n"), {
      algorithm: "ES256", keyid: process.env.APPLE_KEY_ID, issuer: process.env.APPLE_TEAM_ID,
      subject: process.env.APPLE_CLIENT_ID, audience: "https://appleid.apple.com", expiresIn: "5m",
    });
    Object.assign(form, { client_id: process.env.APPLE_CLIENT_ID, client_secret: clientSecret });
  } else {
    endpoint = "https://graph.facebook.com/oauth/access_token";
    Object.assign(form, { client_id: process.env.FACEBOOK_APP_ID, client_secret: process.env.FACEBOOK_APP_SECRET });
  }
  const tokens = await requestJson(endpoint, {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams(form),
  });
  if (provider === "github" || provider === "discord") {
    if (!tokens.access_token) throw new Error("Missing provider token.");
    const github = provider === "github";
    const profile = await requestJson(github ? "https://api.github.com/user" : "https://discord.com/api/v10/users/@me", {
      headers: { Authorization: "Bearer " + tokens.access_token, "User-Agent": "BlockQuest", Accept: "application/json" },
    });
    if (!profile.id) throw new Error("Invalid provider identity.");
    return String(profile.id);
  }
  if (provider === "google") return verifyIdentityToken(tokens.id_token, {
    keysUrl: "https://www.googleapis.com/oauth2/v3/certs",
    issuer: ["https://accounts.google.com", "accounts.google.com"], audience: process.env.GOOGLE_CLIENT_ID, nonce,
  });
  if (provider === "apple") return verifyIdentityToken(tokens.id_token, {
    keysUrl: "https://appleid.apple.com/auth/keys", issuer: "https://appleid.apple.com",
    audience: process.env.APPLE_CLIENT_ID, nonce,
  });
  const appToken = `${process.env.FACEBOOK_APP_ID}|${process.env.FACEBOOK_APP_SECRET}`;
  const debug = new URL("https://graph.facebook.com/debug_token");
  debug.search = new URLSearchParams({ input_token: tokens.access_token, access_token: appToken }).toString();
  const { data } = await requestJson(debug);
  if (!data?.is_valid || String(data.app_id) !== process.env.FACEBOOK_APP_ID || !data.user_id) {
    throw new Error("Invalid Facebook identity.");
  }
  const profile = await requestJson("https://graph.facebook.com/me?fields=id", {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
  });
  if (String(profile.id) !== String(data.user_id)) throw new Error("Facebook identity mismatch.");
  return String(data.user_id);
}

export function clearOAuthCookie(res) {
  res.clearCookie("bq_oauth", { path: "/auth" });
}
