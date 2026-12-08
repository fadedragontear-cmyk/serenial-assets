# Serenial Theatre v1.2
Standalone preview: https://fadedragontear-cmyk.github.io/serenial-assets/cytube/

## Installation (channel owner)
1. Back up existing MOTD, channel CSS, channel JS and external URLs.
2. Keep the current MOTD (not supplied in the handoff). Change its Shop anchor href to https://serenial.org/ and its label/title to Website so the fallback remains correct even when scripts are disabled.
3. Remove the existing celdra-corner external CSS and JS URLs and inline loader. Set channel External CSS URL to https://fadedragontear-cmyk.github.io/serenial-assets/cytube/channel.css?v=3 and External JS URL to https://fadedragontear-cmyk.github.io/serenial-assets/cytube/channel.js?v=3. Alternatively use the contents of install.js as channel JS if external JS is not available. Do not use both. Clear old inline CSS if the new theme is accepted. The new script also loads its stylesheet if necessary.
4. Reload with channel JS enabled. The theatre header preserves actual Discord and YouTube anchors from the original MOTD. If they are missing, set window.SERENIAL_THEATRE_CONFIG = {discordUrl:"YOUR_EXISTING_HTTPS_INVITE",youtubeUrl:"YOUR_EXISTING_HTTPS_CHANNEL"} before the loader.
5. Check playback, chat, queue, mobile widths, and custom script opt-out. Roll back by restoring the original settings; no original assets were deleted.

## Scope
This is a client-only first release. The original Dragon Gems production expression WebPs are copied byte-for-byte from signal-and-salt/casino/public/assets/gems/celdra. Celdra appears without a label or separate panel. Original Website, Discord and YouTube icon art is restored; existing MOTD destinations win. The native chat stays on the right and only the authenticated bot posts actual messages. The Ice r60 GLB from the uploaded pack matches the production source and is loaded from locally hosted base64 chunks by an isolated viewer; the browser verifies its SHA-256. The viewer uses the same Three.js r128 and GLTFLoader as Tavern3D and pauses offscreen/hidden/reduced-motion. No 2D baby dragon is used. The old 70 PNGs remain untouched. Local visual reactions do not post chat messages, call inference or store transcripts. All native CyTube playback, queue and moderation controls stay intact. The actual channel remains owner-installed; the preview is not an authenticated CyTube session.
The optional bot is separate from the browser and requires owner-authorized CyTube credentials and an inference provider configured locally. Never paste credentials into channel CSS/JS or the public repository.

## Celdra Lite experimental local bot
See [bot/README.md](bot/README.md). It starts offline by default, supports scripted mode and opt-in Cloudflare Workers AI, and does not require Koyeb. Live connection and inference need owner-side setup and testing.

## Status and diagnostics
See [ROADMAP.md](ROADMAP.md) for the original four-phase plan and remaining acceptance checks. Run the bot's public diagnostics from Windows with `npm run doctor` (add `-- --model` for the full GLB hash).
