import test from "node:test";
import assert from "node:assert/strict";
import { providerEnabled, startOAuth, verifyState, getProviderSubject } from "../utils/oauth.js";

test("GitHub and Discord use their own OAuth endpoints and validate state", async () => {
  process.env.JWT_SECRET = "test-only-signing-secret";
  process.env.GITHUB_CLIENT_ID = "test-github";
  process.env.GITHUB_CLIENT_SECRET = "test-github-secret";
  process.env.DISCORD_CLIENT_ID = "test-discord";
  process.env.DISCORD_CLIENT_SECRET = "test-discord-secret";
  process.env.OAUTH_BASE_URL = "http://localhost:3000";
  process.env.NODE_ENV = "test";
  const originalFetch = globalThis.fetch;
  try {
    for (const provider of ["github", "discord"]) {
      assert(providerEnabled(provider));
      let cookie;
      const url = new URL(startOAuth(provider, "http://localhost:5177", {
        cookie: (name, value) => { cookie = value; },
      }));
      assert.equal(url.searchParams.get("redirect_uri"), "http://localhost:3000/auth/" + provider + "/callback");
      const state = url.searchParams.get("state");
      assert.equal(verifyState({ headers: { cookie: "bq_oauth=" + cookie } }, provider, state).provider, provider);
      assert.throws(() => verifyState({ headers: { cookie: "bq_oauth=" + cookie } }, provider, "wrong"));
      const calls = [];
      globalThis.fetch = async (url, options) => {
        calls.push(String(url));
        if (options?.method === "POST") {
          assert.equal(options.body.get("client_id"), "test-" + provider);
          return { ok: true, json: async () => ({ access_token: "test-token" }) };
        }
        return { ok: true, json: async () => ({ id: "123" }) };
      };
      assert.equal(await getProviderSubject(provider, "test-code", "test-nonce"), "123");
      assert(calls[0].includes(provider === "github" ? "github.com/login/oauth/access_token" : "discord.com/api/oauth2/token"));
    }
  } finally { globalThis.fetch = originalFetch; }
});
