# Serenial Theatre roadmap (2026-12-08)

## Phase 1 — Repair and consolidate
- [x] GitHub Pages package, preview, script and theme.
- [x] Website link in enhanced navigation; original Shop fallback still requires owner MOTD edit.
- [ ] Owner backup of exact original MOTD and live channel settings; verify custom-script opt-out.

## Phase 2 — Visual modernization
- [x] Native desktop video-left/chat-right CSS; responsive fallback.
- [x] Original graphic Website/Discord/YouTube icons; retain configured destinations.
- [x] Original Dragon Gems expression art hosted with theme; no nameplate or separate dialogue.
- [x] Exact Ice hatchling, integrity checked by renderer; no old PNG sequence.
- [ ] Live desktop/mobile visual check including icon URLs, portrait visibility, GLB render, playback and chat.

## Phase 3 — Celdra on Koyeb
- [x] Scripted bot and optional Workers AI provider; local daily and per-user cooldowns.
- [x] Public diagnostics, isolated login check, Windows launcher and offline tests.
- [x] Adapt core Celdra voice for CyTube, no private data import.
- [x] Dedicated CyTube account configured on the existing Koyeb Celdra service; owner confirms login. Local launcher retained only as fallback.
- [x] Native scripted public @Celdra reply confirmed by owner on 2026-12-09.
- [x] Hosted AI conversation, bounded RAM context, cooldown controls and provider failure diagnostics implemented in Celdra-Cloud commit 8f04c0b370e0f20331cd422cc3a8cf116e81964d.
- [ ] Verify provider/quota and a harmless direct mention with AI enabled; public notice first.
- [ ] Optional occasional unsolicited replies only after owner review and explicit opt-in; no default ambient inference.
- [x] Reuse existing Koyeb service while available; no additional instance. Owner reports service available until December 15.

## Phase 4 — Serenial integration
- [ ] Explicit identity linking design, separate chat context, opt-in memory, Fadepoints and community events.
- [ ] Website link to the theatre, planned alongside other site changes to avoid unnecessary builds.

Deployment evidence: v1.2 commit 3fbe400b6c7640ee574f81947a0ff40fad306c14 completed Pages run 48155260770. Deployment success is not live visual or bot verification. No Supabase schema or Cloudflare Worker deployment is required for Phase 3 hosted trial.
