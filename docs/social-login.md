# Social sign-in

Google, Facebook and Apple sign-in are available when their server credentials are configured. Password sign-in continues to work without these credentials.

## Setup

1. Create an OAuth web application in Google Cloud Console, a Facebook Login app in Meta for Developers, or a Services ID and Sign in with Apple key in the Apple Developer portal.
2. Set OAUTH_BASE_URL to the public backend origin, for example https://your-backend.onrender.com. Set CORS_ORIGIN to the frontend origin, for example https://blockquest-nexus.netlify.app.
3. Register the exact callback URL for each enabled provider:
   - https://your-backend.onrender.com/auth/google/callback
   - https://your-backend.onrender.com/auth/facebook/callback
   - https://your-backend.onrender.com/auth/apple/callback
4. Set the corresponding environment variables on the backend host. Google uses GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. Facebook uses FACEBOOK_APP_ID and FACEBOOK_APP_SECRET; set FACEBOOK_GRAPH_VERSION to a version supported by your app. Apple uses APPLE_CLIENT_ID (Services ID), APPLE_TEAM_ID, APPLE_KEY_ID and APPLE_PRIVATE_KEY.
5. Keep private keys and secrets in the hosting environment or an ignored local .env. Never put them in frontend variables or Git. Restart the backend after changes.

Apple web sign-in requires a registered HTTPS domain and Apple Developer configuration. Local Google/Facebook testing requires registering the exact localhost callback and setting OAUTH_BASE_URL accordingly. Provider approval or development-mode test users may be required.

Each provider identity creates a separate BlockQuest account. Existing password accounts are not automatically linked by email. Sign-in uses state validation and one-time exchange codes; Google and Apple identity tokens are verified against provider signing keys.

## GitHub and Discord

Register a GitHub OAuth app or a Discord application and set the callback to
`https://your-backend.onrender.com/auth/github/callback` or
`https://your-backend.onrender.com/auth/discord/callback` respectively.
Set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET, or DISCORD_CLIENT_ID and
DISCORD_CLIENT_SECRET, on the backend. GitHub requests read:user; Discord requests
identify. Neither integration requests repository or server-management access.

[GitHub OAuth documentation](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps)
[Discord OAuth documentation](https://docs.discord.com/developers/topics/oauth2)
