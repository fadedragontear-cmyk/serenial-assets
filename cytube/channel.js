/* Serenial Theatre v1.0.0 — client-only, no secrets or chat writes. */
(function () {
  "use strict";
  if (window.__serenialTheatre) return;
  const preview = document.body && document.body.dataset.theatrePreview === "true";
  if (!preview && (location.hostname !== "cytu.be" || !/^\/r\/serenial\/?$/i.test(location.pathname))) return;
  window.__serenialTheatre = true;
  const base = "https://fadedragontear-cmyk.github.io/serenial-assets/";
  const cfg = window.SERENIAL_THEATRE_CONFIG || {};
  const links = [
    ["Website", "https://serenial.org/", "site"],
    ["Discord", null, "discord"],
    ["YouTube", null, "youtube"],
    ["Arcade", "https://serenial.org/arcade/", "arcade"],
    ["Tavern", "https://serenial.org/tavern/", "tavern"]
  ];
  const states = {
    idle: ["Standing by", "Your journey begins now."],
    watching: ["Watching", "A new feature is on the screen."],
    amused: ["Chat active", "The theatre is coming alive."],
    sleeping: ["Resting", "Quiet in here. Wake me when the show starts."],
    talking: ["Local reaction", "You rang? The AI chat service is not connected yet."]
  };
  let panel, host, lastActivity = Date.now(), transientUntil = 0, observer, interval, mountTimer, attempts = 0;
  let previousTitle = "", previousCount = 0;
  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }
  function validExternal(raw, kind) {
    try {
      const u = new URL(raw, location.href);
      if (u.protocol !== "https:") return null;
      if (kind === "discord" && !/^(discord\.gg|discord\.com|www\.discord\.com|discordapp\.com)$/i.test(u.hostname)) return null;
      if (kind === "youtube" && !/^(youtube\.com|www\.youtube\.com|m\.youtube\.com|youtu\.be)$/i.test(u.hostname)) return null;
      return u.href;
    } catch (_) { return null; }
  }
  function resolveLink(kind, root) {
    const configured = validExternal(cfg[kind + "Url"], kind);
    if (configured) return configured;
    for (const a of root.querySelectorAll("a[href]")) {
      const url = validExternal(a.getAttribute("href"), kind);
      if (url) return url;
    }
    return null;
  }
  function state(name, duration) {
    if (!panel || !states[name]) return;
    panel.dataset.state = name;
    panel.querySelector(".st-status").textContent = states[name][0];
    panel.querySelector(".st-line").textContent = states[name][1];
    transientUntil = duration ? Date.now() + duration : 0;
  }
  function sprite(kind, atlas, fallback) {
    const node = el("span", "st-sprite st-" + kind);
    node.setAttribute("aria-hidden", "true");
    node.style.setProperty("--st-fallback", 'url("' + base + fallback + '")');
    const image = new Image();
    let expired = false;
    const timeout = setTimeout(() => { expired = true; }, 8000);
    image.onload = () => {
      clearTimeout(timeout);
      if (expired || !node.isConnected) return;
      node.style.setProperty("--st-atlas", 'url("' + base + atlas + '")');
      node.classList.add("st-atlas-ready");
    };
    image.onerror = () => clearTimeout(timeout);
    image.src = base + atlas;
    return node;
  }
  function build(root) {
    const hero = el("section", "st-hero");
    hero.id = "serenial-theatre-hero";
    const content = el("div", "st-hero-copy");
    content.append(el("div", "st-eyebrow", "EST. 2005  /  COMMUNITY WATCH ROOM"), el("h1", "st-wordmark", "SERENIAL"), el("div", "st-subbrand", "THEATRE"), el("p", "st-tagline", "Your journey begins now."));
    const nav = el("nav", "st-nav"); nav.setAttribute("aria-label", "Serenial destinations");
    for (const [label, fixed, kind] of links) {
      const url = fixed || resolveLink(kind, root);
      const a = el(url ? "a" : "span", "st-nav-link st-nav-" + kind, label);
      if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; }
      else { a.setAttribute("aria-disabled", "true"); a.title = "Channel owner has not configured this link."; }
      nav.append(a);
    }
    content.append(nav);
    panel = el("aside", "st-host");
    panel.setAttribute("aria-label", "Celdra resident host");
    const art = el("div", "st-host-art");
    art.append(sprite("celdra", "digital-characters/celdra-dragongirl/v1/runtime/idle.png", "digital-characters/celdra-dragongirl/v1/frames/idle/down/000.png"),
      sprite("dragon", "digital-dragons/dragons/elemental/aether/hatchling_01/sprites_v2/idle.png", "01.png"));
    const card = el("div", "st-host-copy");
    const heading = el("div", "st-host-heading");
    heading.append(el("strong", "", "CELDRA"), el("span", "st-status", "Standing by"));
    const action = el("button", "st-greet", "Say hello"); action.type = "button";
    action.addEventListener("click", () => { lastActivity = Date.now(); state("talking", 6000); });
    card.append(heading, el("div", "st-line", states.idle[1]), action, el("small", "st-mode", "Local mascot · AI chat offline"));
    panel.append(art, card); hero.append(content, panel);
    return hero;
  }
  function changeMedia() { lastActivity = Date.now(); state("watching", 6500); }
  function chatActivity() { lastActivity = Date.now(); if (!transientUntil || Date.now() >= transientUntil) state("amused", 4500); }
  function inspect() {
    const title = document.querySelector("#currenttitle");
    const nextTitle = title ? title.textContent.trim() : "";
    if (nextTitle && previousTitle && nextTitle !== previousTitle) changeMedia();
    if (nextTitle) previousTitle = nextTitle;
    const buffer = document.querySelector("#messagebuffer");
    const count = buffer ? buffer.childElementCount : 0;
    if (count > previousCount && previousCount > 0) chatActivity();
    previousCount = count;
  }
  function stopLegacy() {
    if (typeof window.__destroyCeldraCorner === "function") window.__destroyCeldraCorner();
    document.querySelectorAll("#celdra-corner").forEach(n => n.remove());
  }
  function mount() {
    const root = document.querySelector("#motd");
    if (!root) { if (++attempts < 60) mountTimer = setTimeout(mount, 500); return; }
    if (host === root && root.querySelector("#serenial-theatre-hero")) return;
    stopLegacy();
    host = root;
    const hero = build(root);
    root.prepend(hero);
    // Preserve original message and links for rollback; only replace known branding.
    root.classList.add("st-mounted");
    document.body.classList.add("serenial-theatre");
    state("idle");
    inspect();
    if (!observer) {
      observer = new MutationObserver(records => {
        let remount = !host || !host.isConnected || !host.querySelector("#serenial-theatre-hero");
        if (remount) { mount(); return; }
        if (records.some(r => {
          const n = r.target.nodeType === 1 ? r.target : r.target.parentElement;
          return n && n.closest("#messagebuffer,#currenttitle");
        })) {
          const newChat = records.some(r => r.target.nodeType === 1 && r.target.closest("#messagebuffer") && r.addedNodes.length && [...r.addedNodes].some(n => n.nodeType === 1));
          if (newChat && previousCount > 0) chatActivity();
          inspect();
        }
      });
      observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    if (!interval) interval = setInterval(() => {
      if (document.hidden) return;
      if (transientUntil && Date.now() < transientUntil) return;
      const desired = Date.now() - lastActivity > 120000 ? "sleeping" : "idle";
      if (panel && panel.dataset.state !== desired) state(desired);
    }, 2000);
  }
  function start() {
    if (!document.querySelector('link[data-serenial-theatre-css]')) {
      const css = document.createElement("link");
      css.rel = "stylesheet"; css.href = preview ? "channel.css" : base + "cytube/channel.css?v=1";
      css.dataset.serenialTheatreCss = "true"; document.head.append(css);
    }
    mount();
  }
  window.__destroySerenialTheatre = () => {
    clearInterval(interval); clearTimeout(mountTimer); if (observer) observer.disconnect();
    if (host) { host.querySelector("#serenial-theatre-hero")?.remove(); host.classList.remove("st-mounted"); }
    document.body.classList.remove("serenial-theatre");
    document.querySelector('link[data-serenial-theatre-css]')?.remove();
    delete window.__serenialTheatre;
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, {once:true}); else start();
})();