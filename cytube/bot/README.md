# Celdra Lite — local CyTube bot (experimental)
Runs on your computer while it is on. No Koyeb, Worker deployment, OpenAI or Supabase required. Default offline dry run makes no network requests. Do not run more than one instance.

## Windows (PowerShell)
Install Node.js 22 or later and clone/download this repository. In cytube/bot:
```powershell
npm install
Copy-Item .env.example .env
npm test
npm start
```
Create a dedicated registered CyTube bot account with ordinary chat permissions. Edit .env **locally**, never in GitHub or channel scripts. Set CYTUBE_USERNAME and CYTUBE_PASSWORD, CELDRA_CONNECT=true, keep CELDRA_POST=false to test login. Then enable CELDRA_POST=true to allow replies to explicit Celdra mentions. Scripted mode is the default and has no inference charges.

For genuine generated responses, create a limited Cloudflare Workers AI token and fill CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN and set CELDRA_PROVIDER=cloudflare. The default model is configurable; Gemma 4 26B A4B is a suggested replacement from Cloudflare's November 2026 changelog. Before turning this on, inform room users that explicit mentions may be processed by Cloudflare AI. The local UTC-day ledger counts reply attempts, including failures, with a default limit of 30/day, one reply per 30 seconds and per-viewer cooldown. This is not a guaranteed monetary cap, and other account usage is separate. Check the provider quota and pricing. Disable posting immediately by closing the process.

No chat history is persisted, no unsolicited replies, no private messages or moderation tools. The initial login and live posting have not been verified against the actual room; protocol matches upstream CyTube source. If the socket host differs, stop and verify it independently before modifying the allowlist. The public frontend does not know whether the local bot is running; its status deliberately describes the local mascot only.
