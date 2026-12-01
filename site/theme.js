/* Demo theme service: theme and color mode are stored per alliance in this browser. */
(() => {
  "use strict";
  const THEMES = new Set(["command", "midnight", "emerald", "sunburst", "inferno", "violet"]);
  const MODES = new Set(["dark", "light"]);
  let allianceId = "demo-alliance";
  function normalizeTheme(v) { return THEMES.has(v) ? v : "command"; }
  function normalizeMode(v) { return MODES.has(v) ? v : "dark"; }
  function key(kind) { return `acc.v2.${kind}.${allianceId}`; }
  function read(kind, fallback) { try { return localStorage.getItem(key(kind)) || fallback; } catch (_) { return fallback; } }
  function updateSystemBars(){
    const theme=normalizeTheme(document.documentElement.dataset.theme);
    const mode=normalizeMode(document.documentElement.dataset.mode);
    const color=mode==='light' ? '#ffffff' : '#000000';
    let meta=document.querySelector('meta[name="theme-color"]');
    if(!meta){meta=document.createElement('meta');meta.name='theme-color';document.head.append(meta)}
    meta.setAttribute('content',color);
    document.documentElement.style.setProperty('--acc-system-bar',color);
    document.documentElement.style.backgroundColor=color;
    // The installed app and Android browser read the theme-color meta tag;
    // some Android navigation bars remain under OS control.
  }
  function applyTheme(value) {
    const theme = normalizeTheme(value);
    document.documentElement.dataset.theme = theme;
    updateSystemBars();
    const selector = document.getElementById("theme-app");
    if (selector) selector.value = theme;
    document.querySelectorAll("[data-theme-choice]").forEach(button => {
      const active = button.dataset.themeChoice === theme;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }
  function applyMode(value) {
    const mode = normalizeMode(value);
    document.documentElement.dataset.mode = mode;
    updateSystemBars();
    const selector = document.getElementById("mode-app");
    if (selector) selector.value = mode;
  }
  window.ACCTheme = {
    init() {
      applyTheme(read("theme", "command"));
      applyMode(read("mode", "dark"));
      const selector = document.getElementById("theme-app");
      if (selector) selector.addEventListener("change", () => this.set(selector.value));
      const mode = document.getElementById("mode-app");
      if (mode) mode.addEventListener("change", () => this.setMode(mode.value));
      document.querySelectorAll("[data-theme-choice]").forEach(button => button.addEventListener("click", () => this.set(button.dataset.themeChoice)));
    },
    setAlliance(id) {
      allianceId = String(id || "demo-alliance");
      applyTheme(read("theme", "command"));
      applyMode(read("mode", "dark"));
    },
    get() { return normalizeTheme(document.documentElement.dataset.theme); },
    set(value) {
      const theme = normalizeTheme(value); applyTheme(theme);
      try { localStorage.setItem(key("theme"), theme); } catch (_) {}
      return theme;
    },
    getMode() { return normalizeMode(document.documentElement.dataset.mode); },
    setMode(value) {
      const mode = normalizeMode(value); applyMode(mode);
      try { localStorage.setItem(key("mode"), mode); } catch (_) {}
      return mode;
    }
  };
})();
