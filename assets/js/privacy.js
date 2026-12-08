(() => {
  "use strict";
  const key = "portfolio-analytics-consent-v1";
  const jp = document.documentElement.lang === "ja";
  const modes = ["basic", "granted", "off"];
  const gpc = navigator.globalPrivacyControl === true;
  let saved = null;
  let storageAvailable = true;
  try {
    const raw = localStorage.getItem(key);
    // Verify preference storage is writable; do not collect if opt-out cannot persist.
    localStorage.setItem(key, raw === null ? "null" : raw);
    saved = JSON.parse(raw);
  } catch { storageAvailable = false; }
  // Preserve earlier explicit rejections as a full opt-out, not as cookieless consent.
  const prior = saved && (saved.value === "denied" || saved.value === "off")
    ? "off" : saved && saved.expires > Date.now() && modes.includes(saved.value)
      ? saved.value : null;
  const temporaryOff = new URL(location.href).searchParams.get("analytics") === "off";
  const choice = gpc || !storageAvailable || temporaryOff ? "off" : prior || "basic";
  let loaded = false;
  function clearCookies() {
    for (const name of ["_clck", "_clsk"]) {
      document.cookie = name + "=; Max-Age=0; Path=/; SameSite=Lax";
      document.cookie = name + "=; Max-Age=0; Path=/; Domain=" + location.hostname + "; SameSite=Lax";
    }
  }
  function signal(mode) {
    window.clarity("consentv2", {
      ad_Storage: "denied",
      analytics_Storage: mode === "granted" ? "granted" : "denied"
    });
  }
  function start(mode) {
    if (loaded || mode === "off") return;
    loaded = true;
    window.clarity = window.clarity || function () {
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    signal(mode);
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.clarity.ms/tag/p7j4d70fsy";
    document.head.appendChild(script);
  }
  const panel = document.createElement("section");
  panel.className = "privacy-banner";
  panel.setAttribute("aria-label", jp ? "アクセス解析の設定" : "Analytics preferences");
  panel.hidden = true;
  const labels = jp
    ? {basic:"Cookieなしの解析", granted:"解析Cookieを許可", off:"すべての解析を停止"}
    : {basic:"Cookieless analytics", granted:"Allow analytics cookies", off:"Disable all analytics"};
  panel.innerHTML = jp
    ? '<h2>アクセス解析の設定</h2><p>初期設定では Microsoft Clarity で Cookie を使わない限定的なアクセス解析を行います。解析Cookieの許可は任意です。すべての解析を停止することもできます。 <a href="privacy.html#ja">プライバシーポリシー</a></p>'
    : '<h2>Analytics preferences</h2><p>By default, Microsoft Clarity collects limited analytics without cookies. Analytics cookies are optional. You can also disable all analytics. <a href="privacy.html">Privacy policy</a></p>';
  const status = document.createElement("p");
  status.textContent = (jp ? "現在の設定： " : "Current setting: ") + labels[choice];
  panel.appendChild(status);
  const actions = document.createElement("div");
  actions.className = "privacy-actions";
  if (gpc || !storageAvailable) {
    const note = document.createElement("p");
    note.textContent = jp ? "ブラウザのプライバシー設定または保存制限により解析は停止されています。" : "Analytics is disabled because of your browser privacy settings or unavailable preference storage.";
    panel.appendChild(note);
    const close = document.createElement("button");
    close.type = "button";
    close.textContent = jp ? "閉じる" : "Close";
    close.addEventListener("click", () => { panel.hidden = true; settings.focus(); });
    actions.appendChild(close);
  } else {
    for (const mode of modes) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.choice = mode;
      button.textContent = labels[mode];
      actions.appendChild(button);
    }
  }
  panel.appendChild(actions);
  document.body.appendChild(panel);
  const settings = document.getElementById("privacy-settings");
  settings.addEventListener("click", () => {
    panel.hidden = false;
    panel.querySelector("button").focus();
  });
  panel.addEventListener("click", event => {
    const next = event.target.dataset.choice;
    if (!modes.includes(next) || gpc || !storageAvailable) return;
    try {
      localStorage.setItem(key, JSON.stringify({
        value: next, expires: next === "off" ? null : Date.now() + 180 * 86400000
      }));
    } catch {
      // Fail closed when a new choice cannot be saved; remove any old grant.
      try { localStorage.removeItem(key); } catch {}
      if (loaded) signal("off");
      clearCookies();
      // Prevent another load if storage becomes available during this navigation.
      const url = new URL(location.href);
      url.searchParams.set("analytics", "off");
      location.replace(url.href);
      return;
    }
    if (next !== "granted") {
      if (loaded) signal(next);
      clearCookies();
    }
    if (temporaryOff) {
      const url = new URL(location.href);
      url.searchParams.delete("analytics");
      location.replace(url.href);
    } else if (next !== choice) location.reload();
    else { panel.hidden = true; settings.focus(); }
  });
  if (choice !== "granted") clearCookies();
  if (!temporaryOff && choice !== "off") start(choice);
  if (!prior && !gpc && storageAvailable && !temporaryOff) panel.hidden = false;
  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) {
      if (loaded) signal("off");
      location.reload();
    }
  });
})();
