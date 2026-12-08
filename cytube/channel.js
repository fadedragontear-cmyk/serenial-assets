/* Serenial Theatre v1.2.0 — client-only, no secrets or chat writes. */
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
  const states = { idle: "neutral", watching: "thinking", amused: "happy", sleeping: "neutral", talking: "smug" };
  let panel, portrait, dragonFrame, host, lastActivity = Date.now(), transientUntil = 0, observer, interval, mountTimer, attempts = 0;
  let portraitRequest = 0;
  const portraitUrls = mood => [base + "cytube/assets/celdra-" + mood + ".webp", base + "cytube/assets/celdra-neutral.webp", base + "celdra.png"];
  const iconFiles = {site:"serenial.png", discord:"discord.png", youtube:"youtube.png"};
  const assetOrigin = new URL(base).origin;
  function dragonState(name) { if (dragonFrame && dragonFrame.contentWindow) dragonFrame.contentWindow.postMessage({type:"serenial-dragon-state",state:name},assetOrigin); }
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
    if (kind === "discord") return "https://www.discord.gg/0jHGrvDVojtH1nWP";
    return null;
  }
  function state(name, duration) {
    if (!panel || !portrait || !states[name]) return;
    panel.dataset.state = name;
    dragonState(name);
    const request = ++portraitRequest;
    const urls = portraitUrls(states[name]);
    const load = index => {
      if (request !== portraitRequest || index >= urls.length) return;
      const image = new Image();
      image.onload = () => { if (request === portraitRequest && portrait && portrait.isConnected) { portrait.src = urls[index]; portrait.hidden = false; } };
      image.onerror = () => load(index + 1);
      image.src = urls[index];
    };
    load(0);
    transientUntil = duration ? Date.now() + duration : 0;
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
      if (iconFiles[kind]) {
        a.classList.add("st-icon-link");
        a.setAttribute("aria-label", label);
        const icon = el("img", "st-link-icon");
        icon.src = base + iconFiles[kind]; icon.alt = ""; icon.decoding = "async";
        icon.addEventListener("error", () => { icon.remove(); a.classList.remove("st-icon-link"); }, {once:true});
        a.textContent = ""; a.append(icon, el("span","st-icon-caption",label));
      }
      nav.append(a);
    }
    content.append(nav);
    panel = el("aside", "st-host");
    panel.setAttribute("aria-label", "Celdra portrait");
    portrait = el("img", "st-portrait");
    portrait.alt = "Celdra"; portrait.decoding = "async"; portrait.src = portraitUrls("neutral")[0];
    portrait.addEventListener("error", () => { if (!portrait.src.endsWith("/celdra.png")) portrait.src = base + "celdra.png"; }, {once:true});
    dragonFrame = el("iframe","st-dragon-frame");
    dragonFrame.title = "Animated Ice dragon hatchling";
    dragonFrame.loading = "lazy";
    dragonFrame.setAttribute("aria-hidden","true");
    dragonFrame.tabIndex = -1;
    dragonFrame.src = base + "cytube/hatchling.html?v=3";
    dragonFrame.addEventListener("load", () => dragonState(panel.dataset.state || "idle"));
    panel.append(portrait, dragonFrame);
    hero.append(content, panel);
    return hero;
  }
  function changeMedia() { lastActivity = Date.now(); state("watching", 6500); }
  function chatActivity() { lastActivity = Date.now(); if (!transientUntil || Date.now() >= transientUntil) state("amused", 4500); }
  function isCeldraRow(row) {
    return row && row.nodeType === 1 && [...row.classList].some(cls => cls.toLowerCase() === "chat-msg-" + String(cfg.botUsername || "Celdra").toLowerCase());
  }
  function decorateChat() {
    const buffer = document.querySelector("#messagebuffer");
    if (!buffer) return;
    for (const row of buffer.children) {
      if (isCeldraRow(row)) row.classList.add("st-celdra-message");
    }
  }
  function inspect() {
    decorateChat();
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
          if (newChat) {
            const celdraSpoke = records.some(r => r.target.nodeType === 1 && r.target.closest("#messagebuffer") && [...r.addedNodes].some(isCeldraRow));
            if (celdraSpoke) { lastActivity = Date.now(); state("talking", 5500); }
            else if (previousCount > 0) chatActivity();
          }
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
  function onDragonMessage(event) {
    if (event.origin !== assetOrigin || !dragonFrame || event.source !== dragonFrame.contentWindow) return;
    if (event.data?.type === "serenial-dragon-ready") { dragonFrame.classList.add("st-dragon-ready"); dragonState(panel.dataset.state || "idle"); }
    if (event.data?.type === "serenial-dragon-error") dragonFrame.classList.remove("st-dragon-ready");
  }
  function start() {
    window.addEventListener("message",onDragonMessage);
    if (!document.querySelector('link[data-serenial-theatre-css]')) {
      const css = document.createElement("link");
      css.rel = "stylesheet"; css.href = preview ? "channel.css" : base + "cytube/channel.css?v=3";
      css.dataset.serenialTheatreCss = "true"; document.head.append(css);
    }
    mount();
  }
  window.__destroySerenialTheatre = () => {
    window.removeEventListener("message",onDragonMessage);
    clearInterval(interval); clearTimeout(mountTimer); if (observer) observer.disconnect();
    if (host) { host.querySelector("#serenial-theatre-hero")?.remove(); host.classList.remove("st-mounted"); }
    document.querySelectorAll(".st-celdra-message").forEach(n => n.classList.remove("st-celdra-message"));
    document.body.classList.remove("serenial-theatre");
    document.querySelector('link[data-serenial-theatre-css]')?.remove();
    delete window.__serenialTheatre;
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, {once:true}); else start();
})();