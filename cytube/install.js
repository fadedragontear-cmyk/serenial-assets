/* Paste into CyTube channel JavaScript. Remove old celdra-corner loader. */
(function () {
  if (document.querySelector("script[data-serenial-theatre-loader]")) return;
  const script = document.createElement("script");
  script.src = "https://fadedragontear-cmyk.github.io/serenial-assets/cytube/channel.js?v=2";
  script.dataset.serenialTheatreLoader = "true";
  document.head.appendChild(script);
})();