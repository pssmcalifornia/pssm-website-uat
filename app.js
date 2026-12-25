"use strict";
(() => {
  const { ui, chapters } = window.PSSM_CONTENT;
  const countrySelect = document.querySelector("#country");
  const languageSelect = document.querySelector("#language");
  const params = new URLSearchParams(location.search);
  const validCountry = value => Object.hasOwn(chapters, value);
  const validLanguage = value => Object.hasOwn(ui, value);
  function readPrefs() { try { return JSON.parse(localStorage.getItem("pssm-uat-preferences") || "{}") || {}; } catch { return {}; } }
  const prefs = readPrefs();
  const browserLocale = navigator.language || "";
  const localeRegion = browserLocale.split("-").at(-1)?.toUpperCase();
  const localeCountry = validCountry(localeRegion) ? localeRegion : "IN";
  let fromLocale = !validCountry(params.get("country")) && !validCountry(prefs.country);
  let country = validCountry(params.get("country")) ? params.get("country") : validCountry(prefs.country) ? prefs.country : localeCountry;
  let language = validLanguage(params.get("lang")) ? params.get("lang") : validLanguage(prefs.language) ? prefs.language : browserLocale.toLowerCase().startsWith("te") ? "te" : "en";
  const el = (tag, cls, value) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = value;
    return node;
  };
  function cards(targetId, data) {
    const target = document.getElementById(targetId);
    target.replaceChildren(...data.map(item => {
      const article = el("article", "content-card");
      const top = el("div", "card-top");
      top.append(el("span", "card-tag", item.tag));
      if (item.time) top.append(el("span", "card-meta", item.time));
      article.append(top, el("h3", "", item.title), el("p", "", item.description), el("p", "card-location", "⌖ " + item.location));
      return article;
    }));
  }
  function updateURL() {
    const next = new URL(location.href);
    next.searchParams.set("country", country);
    next.searchParams.set("lang", language);
    history.replaceState(null, "", next);
  }
  function render(save = false) {
    const t = ui[language], chapter = chapters[country], local = chapter[language];
    document.documentElement.lang = language;
    document.title = t.title;
    countrySelect.value = country;
    languageSelect.value = language;
    document.querySelectorAll("[data-i18n]").forEach(node => { node.textContent = t[node.dataset.i18n]; });
    document.querySelectorAll("[data-i18n-alt]").forEach(node => { node.alt = t[node.dataset.i18nAlt]; });
    document.querySelectorAll("[data-i18n-aria]").forEach(node => { node.setAttribute("aria-label", t[node.dataset.i18nAria]); });
    document.querySelector("#chapter-flag").textContent = chapter.flag;
    document.querySelector("#chapter-name").textContent = local.name;
    document.querySelector("#chapter-description").textContent = local.description;
    document.querySelector("#chapter-status").textContent = fromLocale ? t.initialHint : t.chapterStatus;
    document.querySelector("#share-status").textContent = "";
    document.querySelector("#events-intro").textContent = t.eventsIntro;
    document.querySelector("#centres-intro").textContent = t.centresIntro;
    cards("event-cards", local.events);
    cards("centre-cards", local.centres);
    document.querySelector("#meditation-steps").replaceChildren(...t.steps.map(([title, desc]) => {
      const li = el("li");
      li.append(el("strong", "", title), el("span", "", desc));
      return li;
    }));
    updateURL();
    if (save) { try { localStorage.setItem("pssm-uat-preferences", JSON.stringify({country, language})); } catch {} }
  }
  countrySelect.addEventListener("change", () => { if (validCountry(countrySelect.value)) { country = countrySelect.value; fromLocale = false; render(true); } });
  languageSelect.addEventListener("change", () => { if (validLanguage(languageSelect.value)) { language = languageSelect.value; render(true); } });
  const share = document.getElementById("share"), status = document.getElementById("share-status");
  share.addEventListener("click", async () => {
    const t = ui[language];
    try {
      const url = new URL(location.href);
      url.hash = "";
      await navigator.clipboard.writeText(url.href);
      share.textContent = t.copied;
      status.textContent = t.copied;
    } catch { share.textContent = t.copyError; status.textContent = t.copyError; }
  });
  render();
})();
