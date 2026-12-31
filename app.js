'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'fr-colissimo-size.language';
const stateStorageKey = 'fr-colissimo-size.state.v1';
const SCHEMA_VERSION = 1;

const DEFAULTS = Object.freeze({
  weight: 850,
  unit: 'g',
  lengthCm: 33,
  widthCm: 22,
  heightCm: 12,
  mode: 'all'
});

const PRESETS = Object.freeze({
  letter: { weight: 180, unit: 'g', lengthCm: 24, widthCm: 17, heightCm: 2 },
  shoebox: { weight: 850, unit: 'g', lengthCm: 33, widthCm: 22, heightCm: 12 },
  large: { weight: 4.5, unit: 'kg', lengthCm: 50, widthCm: 40, heightCm: 30 }
});

const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
let toastTimer = 0;

function showToast(message, durationMs = 1800) {
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = String(message ?? '');
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

// Global escape hatch for unexpected runtime errors.
function showErrorRecovery() {
  const banner = el('errorBanner');
  if (banner) banner.hidden = false;
}
window.addEventListener('error', showErrorRecovery);
window.addEventListener('unhandledrejection', showErrorRecovery);

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function fmtTemplate(str, vars) {
  return String(str).replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? String(vars[k]) : ''));
}

function fmtPrice(eur, lang) {
  const fixed = eur.toFixed(2);
  return (lang === 'fr' ? fixed.replace('.', ',') : fixed) + ' €';
}

function fmtWeight(grams, lang) {
  if (grams >= 1000) {
    const kg = grams / 1000;
    const str = Number.isInteger(kg) ? String(kg) : String(Math.round(kg * 100) / 100);
    return (lang === 'fr' ? str.replace('.', ',') : str) + ' kg';
  }
  return Math.round(grams) + ' g';
}

function fmtNum(n, lang) {
  const s = String(Math.round(n * 100) / 100);
  return lang === 'fr' ? s.replace('.', ',') : s;
}

function loadState() {
  const next = { ...DEFAULTS };
  try {
    const raw = localStorage.getItem(stateStorageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.schemaVersion === SCHEMA_VERSION) {
        if (typeof parsed.weight === 'number' && parsed.weight > 0) next.weight = parsed.weight;
        if (parsed.unit === 'g' || parsed.unit === 'kg') next.unit = parsed.unit;
        if (typeof parsed.lengthCm === 'number' && parsed.lengthCm > 0) next.lengthCm = parsed.lengthCm;
        if (typeof parsed.widthCm === 'number' && parsed.widthCm > 0) next.widthCm = parsed.widthCm;
        if (typeof parsed.heightCm === 'number' && parsed.heightCm > 0) next.heightCm = parsed.heightCm;
        if (parsed.mode === 'all' || parsed.mode === 'relay' || parsed.mode === 'home') next.mode = parsed.mode;
      }
    }
  } catch {}

  const hash = location.hash.slice(1);
  if (hash) {
    const hp = new URLSearchParams(hash);
    const hw = Number(hp.get('w'));
    const hu = hp.get('u');
    const hl = Number(hp.get('l'));
    const hwi = Number(hp.get('wi'));
    const hh = Number(hp.get('h'));
    const hm = hp.get('m');
    if (Number.isFinite(hw) && hw > 0) next.weight = hw;
    if (hu === 'g' || hu === 'kg') next.unit = hu;
    if (Number.isFinite(hl) && hl > 0) next.lengthCm = hl;
    if (Number.isFinite(hwi) && hwi > 0) next.widthCm = hwi;
    if (Number.isFinite(hh) && hh > 0) next.heightCm = hh;
    if (hm === 'all' || hm === 'relay' || hm === 'home') next.mode = hm;
  }
  return next;
}

let state = loadState();

function saveState() {
  try {
    localStorage.setItem(stateStorageKey, JSON.stringify({ schemaVersion: SCHEMA_VERSION, ...state }));
  } catch {}
}

function syncInputsFromState() {
  el('weight').value = String(state.weight);
  el('dimL').value = String(state.lengthCm);
  el('dimW').value = String(state.widthCm);
  el('dimH').value = String(state.heightCm);

  el('unitG').classList.toggle('active', state.unit === 'g');
  el('unitG').setAttribute('aria-pressed', String(state.unit === 'g'));
  el('unitKg').classList.toggle('active', state.unit === 'kg');
  el('unitKg').setAttribute('aria-pressed', String(state.unit === 'kg'));

  const modeMap = { all: 'modeAll', relay: 'modeRelay', home: 'modeHome' };
  for (const [m, id] of Object.entries(modeMap)) {
    const active = state.mode === m;
    el(id).classList.toggle('active', active);
    el(id).setAttribute('aria-pressed', String(active));
  }
}

function formatReason(r, t, lang) {
  if (r.code === 'overWeight') {
    return fmtTemplate(t.reasonOverWeight, {
      actual: fmtWeight(r.actual, lang),
      limit: fmtWeight(r.limit, lang)
    });
  }
  if (r.code === 'overThickness') {
    return fmtTemplate(t.reasonOverThickness, {
      actual: fmtNum(r.actual, lang),
      limit: fmtNum(r.limit, lang)
    });
  }
  if (r.code === 'overMaxSide') {
    return fmtTemplate(t.reasonOverMaxSide, {
      actual: fmtNum(r.actual, lang),
      limit: fmtNum(r.limit, lang)
    });
  }
  if (r.code === 'overSum') {
    return fmtTemplate(t.reasonOverSum, {
      actual: fmtNum(r.actual, lang),
      limit: fmtNum(r.limit, lang)
    });
  }
  if (r.code === 'overLocker') {
    return fmtTemplate(t.reasonOverLocker, {
      limit: r.limit.join('×')
    });
  }
  return '';
}

function renderOptionRow(opt, isBest, t, lang) {
  const li = document.createElement('li');
  li.className = 'option-row' + (isBest ? ' is-best' : '') + (!opt.eligible ? ' is-ineligible' : '');

  const info = document.createElement('div');
  info.className = 'option-info';

  const head = document.createElement('div');
  head.className = 'option-head';

  const name = document.createElement('span');
  name.className = 'option-name';
  name.textContent = t[opt.carrierKey] + ' · ' + t[opt.serviceKey];

  const tag = document.createElement('span');
  tag.className = 'channel-tag';
  tag.textContent = t[opt.badgeKey];

  head.append(name, tag);
  info.append(head);

  const meta = document.createElement('div');
  meta.className = 'option-meta';
  if (opt.eligible) {
    meta.textContent = fmtTemplate(t.tierCap, { limit: fmtWeight(opt.tierMaxG, lang) });
  } else {
    meta.textContent = opt.reasons.map(r => formatReason(r, t, lang)).join(' · ');
  }
  info.append(meta);

  if (opt.eligible && opt.softNoteKey) {
    const note = document.createElement('div');
    note.className = 'option-note';
    note.textContent = t[opt.softNoteKey];
    info.append(note);
  }

  const price = document.createElement('div');
  price.className = 'option-price';
  price.dir = 'ltr';
  price.textContent = opt.eligible ? fmtPrice(opt.price, lang) : '—';

  li.append(info, price);
  return li;
}

let lastEval = null;

function renderResults() {
  const lang = currentLang();
  const t = messages[lang];
  const weightG = state.unit === 'kg' ? state.weight * 1000 : state.weight;
  const res = evaluateShipping({
    weightG,
    lengthCm: state.lengthCm,
    widthCm: state.widthCm,
    heightCm: state.heightCm,
    mode: state.mode
  });
  lastEval = res;

  const badge = el('heroBadge');
  const metrics = el('heroMetrics');
  const carrier = el('heroCarrier');
  const service = el('heroService');
  const sub = el('heroSub');
  const price = el('heroPrice');
  const savings = el('heroSavings');
  const shareBtn = el('share');
  const listWrap = el('resultsList');
  listWrap.replaceChildren();

  if (!res.valid) {
    badge.className = 'hero-badge none';
    badge.textContent = t.bestBadge;
    metrics.textContent = '';
    carrier.textContent = '';
    service.textContent = res.errorCode === 'outOfRange' ? t.errorOutOfRange : t.errorInvalidInput;
    sub.textContent = '';
    price.textContent = '—';
    savings.textContent = '';
    shareBtn.disabled = true;
    return;
  }

  metrics.textContent =
    fmtTemplate(t.sumMetric, { sum: fmtNum(res.sumCm, lang) }) + ' · ' +
    fmtTemplate(t.thicknessMetric, { min: fmtNum(res.thicknessCm, lang) });

  if (res.best) {
    badge.className = 'hero-badge';
    badge.textContent = t.bestBadge;
    carrier.textContent = t[res.best.carrierKey];
    service.textContent = t[res.best.serviceKey];
    sub.textContent = t[res.best.badgeKey] + ' · ' + fmtTemplate(t.tierCap, { limit: fmtWeight(res.best.tierMaxG, lang) });
    price.textContent = fmtPrice(res.best.price, lang);
    if (res.savings > 0 && res.compareTarget) {
      savings.textContent = fmtTemplate(t.savingsVs, {
        amount: fmtPrice(res.savings, lang),
        target: t[res.compareTarget.carrierKey] + ' ' + t[res.compareTarget.serviceKey]
      });
    } else {
      savings.textContent = '';
    }
    shareBtn.disabled = false;
  } else {
    badge.className = 'hero-badge none';
    badge.textContent = '—';
    carrier.textContent = '';
    service.textContent = t.bestNoneTitle;
    sub.textContent = t.bestNoneHint;
    price.textContent = '—';
    savings.textContent = '';
    shareBtn.disabled = false;
  }

  if (res.eligible.length) {
    const h = document.createElement('h3');
    h.className = 'group-title';
    h.textContent = fmtTemplate(t.eligibleHeader, { count: res.eligible.length });
    const ul = document.createElement('ul');
    ul.className = 'option-ul';
    for (const opt of res.eligible) {
      ul.append(renderOptionRow(opt, res.best && opt.id === res.best.id, t, lang));
    }
    listWrap.append(h, ul);
  }

  if (res.ineligible.length) {
    const h = document.createElement('h3');
    h.className = 'group-title';
    h.textContent = fmtTemplate(t.ineligibleHeader, { count: res.ineligible.length });
    const ul = document.createElement('ul');
    ul.className = 'option-ul';
    for (const opt of res.ineligible) {
      ul.append(renderOptionRow(opt, false, t, lang));
    }
    listWrap.append(h, ul);
  }
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle + ' — FR';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = t[node.dataset.text];
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'fr-colissimo-size', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  renderResults();
}

function readNumericInput(id) {
  const val = parseFloat(el(id).value.replace(',', '.'));
  return Number.isFinite(val) ? val : 0;
}

function onInputUpdate() {
  state.weight = readNumericInput('weight');
  state.lengthCm = readNumericInput('dimL');
  state.widthCm = readNumericInput('dimW');
  state.heightCm = readNumericInput('dimH');
  saveState();
  renderResults();
}

el('weight').addEventListener('input', onInputUpdate);
el('dimL').addEventListener('input', onInputUpdate);
el('dimW').addEventListener('input', onInputUpdate);
el('dimH').addEventListener('input', onInputUpdate);

el('unitG').onclick = () => {
  if (state.unit === 'g') return;
  state.unit = 'g';
  if (state.weight > 0) state.weight = Math.round(state.weight * 1000);
  syncInputsFromState();
  saveState();
  renderResults();
};

el('unitKg').onclick = () => {
  if (state.unit === 'kg') return;
  state.unit = 'kg';
  if (state.weight > 0) state.weight = Math.round((state.weight / 1000) * 1000) / 1000;
  syncInputsFromState();
  saveState();
  renderResults();
};

for (const [modeVal, id] of [['all', 'modeAll'], ['relay', 'modeRelay'], ['home', 'modeHome']]) {
  el(id).onclick = () => {
    state.mode = modeVal;
    syncInputsFromState();
    saveState();
    renderResults();
  };
}

for (const [key, id] of [['letter', 'presetLetter'], ['shoebox', 'presetShoebox'], ['large', 'presetLarge']]) {
  el(id).onclick = () => {
    Object.assign(state, PRESETS[key]);
    syncInputsFromState();
    saveState();
    renderResults();
  };
}

el('reset').onclick = () => {
  state = { ...DEFAULTS };
  syncInputsFromState();
  saveState();
  if (location.protocol !== 'file:' && location.hash) {
    history.replaceState(null, '', location.pathname + location.search);
  }
  renderResults();
};

el('recoverBtn').onclick = () => {
  try { localStorage.removeItem(stateStorageKey); localStorage.removeItem(langStorageKey); } catch {}
  choice = undefined;
  state = { ...DEFAULTS };
  syncInputsFromState();
  translate();
  const banner = el('errorBanner');
  if (banner) banner.hidden = true;
};

el('share').onclick = async () => {
  if (!lastEval || !lastEval.valid) return;
  const lang = currentLang();
  const t = messages[lang];
  const hashParams = new URLSearchParams({
    w: String(state.weight),
    u: state.unit,
    l: String(state.lengthCm),
    wi: String(state.widthCm),
    h: String(state.heightCm),
    m: state.mode
  });
  const baseUrl = location.protocol === 'file:'
    ? 'https://peterkuo.github.io/fr-colissimo-size/'
    : location.origin + location.pathname;
  const shareUrl = baseUrl + '#' + hashParams.toString();

  const dimsText = `${fmtNum(state.lengthCm, lang)}×${fmtNum(state.widthCm, lang)}×${fmtNum(state.heightCm, lang)} cm · ${fmtWeight(lastEval.weightG, lang)}`;
  const bestLine = lastEval.best
    ? `${t[lastEval.best.carrierKey]} ${t[lastEval.best.serviceKey]}: ${fmtPrice(lastEval.best.price, lang)}`
    : t.bestNoneTitle;
  const summary = `${t.appTitle} (${dimsText})\n${bestLine}\n${shareUrl}`;

  if (navigator.share) {
    try {
      await navigator.share({ title: t.appTitle, text: `${dimsText} — ${bestLine}`, url: shareUrl });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(summary);
      showToast(t.shareCopied);
      return;
    }
  } catch {}
  showToast(t.shareFailed, 2600);
};

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(langStorageKey, choice);
    else localStorage.removeItem(langStorageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

syncInputsFromState();
translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
