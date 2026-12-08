(() => {
  "use strict";
  const key = "portfolio-analytics-consent-v1";
  const jp = document.documentElement.lang === "ja";
  let choice = null;
  try { const saved = JSON.parse(localStorage.getItem(key)); if (saved && saved.expires > Date.now() && ["granted","denied"].includes(saved.value)) choice = saved.value; } catch {}
  let loaded = false;
  function start() {
    if (loaded) return;
    loaded = true;
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    window.clarity("consentv2", {ad_Storage: "denied", analytics_Storage: "granted"});
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.clarity.ms/tag/p7j4d70fsy";
    document.head.appendChild(script);
  }
  function clearCookies() {
    for (const name of ["_clck","_clsk"]) {
      document.cookie = name + "=; Max-Age=0; Path=/; SameSite=Lax";
      document.cookie = name + "=; Max-Age=0; Path=/; Domain=" + location.hostname + "; SameSite=Lax";
    }
  }
  const panel = document.createElement("section");
  panel.className = "privacy-banner";
  panel.setAttribute("aria-label", jp ? "アクセス解析の設定" : "Analytics preferences");
  panel.hidden = true;
  panel.innerHTML = jp
    ? '<h2>アクセス解析の設定</h2><p>サイト改善のため、同意した場合のみ Microsoft Clarity を使用します。アクセス解析は任意です。<a href="privacy.html#ja">プライバシーポリシー</a></p><div class="privacy-actions"><button type="button" data-choice="denied">拒否する</button><button type="button" data-choice="granted">同意する</button></div>'
    : '<h2>Analytics preferences</h2><p>With your permission, Microsoft Clarity helps us improve this portfolio. Analytics is optional. <a href="privacy.html">Privacy policy</a></p><div class="privacy-actions"><button type="button" data-choice="denied">Reject analytics</button><button type="button" data-choice="granted">Accept analytics</button></div>';
  document.body.appendChild(panel);
  const settings = document.getElementById("privacy-settings");
  settings.addEventListener("click", () => { panel.hidden = false; panel.querySelector("button").focus(); });
  panel.addEventListener("click", event => {
    const next = event.target.dataset.choice;
    if (!["granted","denied"].includes(next)) return;
    try { localStorage.setItem(key, JSON.stringify({value:next,expires:Date.now()+180*86400000})); } catch { try { localStorage.removeItem(key); } catch {} }
    choice = next;
    panel.hidden = true;
    settings.focus();
    if (next === "granted") start();
    else {
      if (loaded && typeof window.clarity === "function") window.clarity("consentv2", {ad_Storage:"denied",analytics_Storage:"denied"});
      clearCookies();
      if (loaded) location.reload();
    }
  });
  if (choice === "granted") start();
  else { clearCookies(); if (choice === null) panel.hidden = false; }
  window.addEventListener("storage", event => { if (event.key === key || event.key === null) location.reload(); });
})();
