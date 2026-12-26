'use strict';

const el = id => document.getElementById(id);
const storageKey = 'au-abn-bas.language';
const stateKey = 'au-abn-bas.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  gstRegistered: true,
  quarter: 'Q1',
  qSales: 27500,
  qExpenses: 5500,
  paygMode: 'auto',
  paygRate: 15,
  invoiceAmount: 1100,
  invoiceMode: 'inc'
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatAud(amount, decimals = 0) {
  const n = Number(amount) || 0;
  const abs = Math.abs(n);
  const formatted = abs.toLocaleString('en-AU', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
  return (n < 0 ? '−$' : '$') + formatted;
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'au-abn-bas', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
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

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      }
    } catch {}
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderSplitBar(res) {
  const svg = el('basSvg');
  if (!svg) return;
  const W = 640;
  const padX = 12;
  const barW = W - padX * 2;
  const barY = 14;
  const barH = 22;

  const nodes = [];
  nodes.push(svgEl('rect', {
    x: padX, y: barY, width: barW, height: barH, rx: 6,
    fill: '#e2e0d5'
  }));

  const keepPos = Math.max(0, res.netKeep);
  const expPos = Math.max(0, res.qExpenses !== undefined ? res.config.qExpenses : res.expensesExGst);
  const gstPos = Math.max(0, res.netGst);
  const paygPos = Math.max(0, res.paygReserve);
  const total = keepPos + expPos + gstPos + paygPos;

  if (total > 0) {
    const segs = [
      { val: keepPos, color: '#1d5b49', label: 'Keep' },
      { val: expPos, color: '#c7c3b4', label: 'Expenses' },
      { val: gstPos, color: '#d9a441', label: 'GST' },
      { val: paygPos, color: '#4b6a78', label: 'PAYG' }
    ].filter(s => s.val > 0);

    let cursorX = padX;
    for (let i = 0; i < segs.length; i++) {
      const seg = segs[i];
      const w = i === segs.length - 1
        ? Math.max(0, padX + barW - cursorX)
        : (seg.val / total) * barW;
      if (w >= 0.5) {
        nodes.push(svgEl('rect', {
          x: cursorX.toFixed(1),
          y: barY,
          width: w.toFixed(1),
          height: barH,
          fill: seg.color
        }));
      }
      const pct = Math.round((seg.val / total) * 100);
      if (w >= 46) {
        nodes.push(svgEl('text', {
          x: (cursorX + w / 2).toFixed(1),
          y: barY + 38,
          'text-anchor': 'middle',
          fill: '#56635b',
          'font-size': 11,
          'font-weight': 600
        }, `${pct}%`));
      }
      cursorX += w;
    }
  } else {
    nodes.push(svgEl('text', {
      x: W / 2, y: barY + 38, 'text-anchor': 'middle', fill: '#56635b', 'font-size': 11
    }, '$0'));
  }

  svg.replaceChildren(...nodes);
}

function render() {
  const t = messages[currentLang()];
  const res = computeBasPrep(state);
  state = res.config;

  // Hero card
  const isRefund = res.netBasAndPayg < 0;
  el('heroLabel').textContent = isRefund ? t.heroLabelRefund : t.heroLabelPayable;
  el('totalReserveValue').textContent = formatAud(isRefund ? res.netRefund : res.totalSetAside);

  if (state.gstRegistered) {
    el('reserveSub').textContent = t.heroSubGstPayg
      .replace('{gst}', formatAud(res.netGst))
      .replace('{payg}', formatAud(res.paygReserve));
  } else {
    el('reserveSub').textContent = t.heroSubNoGst
      .replace('{payg}', formatAud(res.paygReserve));
  }

  const pill = el('statusPill');
  const statusMap = {
    safe: t.statusBelow,
    near: t.statusNear,
    over: t.statusOver
  };
  pill.dataset.status = res.thresholdStatus;
  pill.textContent = statusMap[res.thresholdStatus];

  el('thresholdText').textContent = `${formatAud(res.annualisedTurnover)} / $75,000`;
  const fill = el('thresholdFill');
  fill.dataset.status = res.thresholdStatus;
  fill.style.width = `${Math.min(100, Math.max(0, res.thresholdPct)).toFixed(1)}%`;

  const headroomStr = res.thresholdHeadroom >= 0
    ? t.thresholdHeadroom.replace('{amt}', formatAud(res.thresholdHeadroom))
    : t.thresholdOverBy.replace('{amt}', formatAud(-res.thresholdHeadroom));
  el('thresholdPctText').textContent = `${Math.round(res.thresholdPct)}% · ${headroomStr}`;

  // Quarter pills
  for (const btn of document.querySelectorAll('[data-quarter]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.quarter === state.quarter));
  }
  el('quarterDue').textContent = `${res.quarterInfo.period} · ${t.dueText.replace('{due}', res.quarterInfo.due)}`;

  // GST registration toggle
  for (const btn of document.querySelectorAll('[data-gst]')) {
    const wantReg = btn.dataset.gst === 'reg';
    btn.setAttribute('aria-pressed', String(wantReg === state.gstRegistered));
  }

  // Sales & expenses inputs + subtitles
  el('qSalesLabel').textContent = state.gstRegistered ? t.salesLabelReg : t.salesLabelUnreg;
  el('qExpLabel').textContent = state.gstRegistered ? t.expLabelReg : t.expLabelUnreg;

  const salesInput = el('qSales');
  if (document.activeElement !== salesInput) salesInput.value = String(state.qSales);
  el('qSalesRange').value = String(Math.min(80000, state.qSales));
  el('qSalesSub').textContent = state.gstRegistered
    ? t.salesSubReg.replace('{ex}', formatAud(res.salesExGst)).replace('{gst}', formatAud(res.label1A))
    : t.salesSubUnreg.replace('{ann}', formatAud(res.annualisedTurnover));

  const expInput = el('qExp');
  if (document.activeElement !== expInput) expInput.value = String(state.qExpenses);
  el('qExpRange').value = String(Math.min(40000, state.qExpenses));
  el('qExpSub').textContent = state.gstRegistered
    ? t.expSubReg.replace('{ex}', formatAud(res.expensesExGst)).replace('{gst}', formatAud(res.label1B))
    : t.expSubUnreg.replace('{profit}', formatAud(res.quarterlyNetProfit));

  // PAYG controls
  for (const btn of document.querySelectorAll('[data-payg]')) {
    const val = btn.dataset.payg;
    const pressed = val === 'auto'
      ? state.paygMode === 'auto'
      : (state.paygMode === 'custom' && Number(val) === state.paygRate);
    btn.setAttribute('aria-pressed', String(pressed));
  }
  const paygInput = el('paygRateInput');
  if (document.activeElement !== paygInput) {
    paygInput.value = state.paygMode === 'auto'
      ? String(Math.round(res.effectivePaygRate * 10) / 10)
      : String(state.paygRate);
  }
  el('paygSub').textContent = (state.paygMode === 'auto' ? t.paygSubAuto : t.paygSubCustom)
    .replace('{rate}', res.effectivePaygRate.toFixed(1))
    .replace('{amt}', formatAud(res.paygReserve));

  // BAS breakdown
  el('box1A').textContent = formatAud(res.label1A);
  el('box1B').textContent = formatAud(res.label1B);
  el('boxNetGst').textContent = res.netGst >= 0
    ? t.boxNetGstPay.replace('{amt}', formatAud(res.netGst))
    : t.boxNetGstRef.replace('{amt}', formatAud(-res.netGst));
  el('boxNetKeep').textContent = formatAud(res.netKeep);

  // Quick 1/11 invoice extractor
  for (const btn of document.querySelectorAll('[data-inv-mode]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.invMode === state.invoiceMode));
  }
  const invInput = el('invoiceAmt');
  if (document.activeElement !== invInput) invInput.value = String(state.invoiceAmount);
  el('invoiceResult').textContent = state.invoiceMode === 'inc'
    ? t.invoiceOutInc
        .replace('{gst}', formatAud(res.invoice.gst, 2))
        .replace('{ex}', formatAud(res.invoice.exGst, 2))
    : t.invoiceOutEx
        .replace('{gst}', formatAud(res.invoice.gst, 2))
        .replace('{inc}', formatAud(res.invoice.incGst, 2));

  renderSplitBar(res);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-quarter]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, quarter: btn.dataset.quarter });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-gst]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, gstRegistered: btn.dataset.gst === 'reg' });
    saveState();
    render();
  };
}

function updateSales(next) {
  state = normalizeConfig({ ...state, qSales: next });
  saveState();
  render();
}
el('qSalesDown').onclick = () => updateSales(Math.max(0, state.qSales - 500));
el('qSalesUp').onclick = () => updateSales(state.qSales + 500);
el('qSales').oninput = () => {
  const v = Number(el('qSales').value);
  if (Number.isFinite(v) && v >= 0) updateSales(v);
};
el('qSales').onblur = () => { el('qSales').value = String(state.qSales); };
el('qSalesRange').oninput = () => updateSales(Number(el('qSalesRange').value));

function updateExp(next) {
  state = normalizeConfig({ ...state, qExpenses: next });
  saveState();
  render();
}
el('qExpDown').onclick = () => updateExp(Math.max(0, state.qExpenses - 200));
el('qExpUp').onclick = () => updateExp(state.qExpenses + 200);
el('qExp').oninput = () => {
  const v = Number(el('qExp').value);
  if (Number.isFinite(v) && v >= 0) updateExp(v);
};
el('qExp').onblur = () => { el('qExp').value = String(state.qExpenses); };
el('qExpRange').oninput = () => updateExp(Number(el('qExpRange').value));

for (const btn of document.querySelectorAll('[data-payg]')) {
  btn.onclick = () => {
    const val = btn.dataset.payg;
    if (val === 'auto') {
      state = normalizeConfig({ ...state, paygMode: 'auto' });
    } else {
      state = normalizeConfig({ ...state, paygMode: 'custom', paygRate: Number(val) });
    }
    saveState();
    render();
  };
}

function updatePaygRate(next) {
  state = normalizeConfig({ ...state, paygMode: 'custom', paygRate: next });
  saveState();
  render();
}
el('paygDown').onclick = () => {
  const base = state.paygMode === 'auto' ? Math.round(computeBasPrep(state).effectivePaygRate) : state.paygRate;
  updatePaygRate(Math.max(0, base - 1));
};
el('paygUp').onclick = () => {
  const base = state.paygMode === 'auto' ? Math.round(computeBasPrep(state).effectivePaygRate) : state.paygRate;
  updatePaygRate(Math.min(50, base + 1));
};
el('paygRateInput').oninput = () => {
  const v = Number(el('paygRateInput').value);
  if (Number.isFinite(v) && v >= 0) updatePaygRate(v);
};
el('paygRateInput').onblur = () => {
  const res = computeBasPrep(state);
  el('paygRateInput').value = state.paygMode === 'auto'
    ? String(Math.round(res.effectivePaygRate * 10) / 10)
    : String(state.paygRate);
};

for (const btn of document.querySelectorAll('[data-inv-mode]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, invoiceMode: btn.dataset.invMode });
    saveState();
    render();
  };
}
el('invoiceAmt').oninput = () => {
  const v = Number(el('invoiceAmt').value);
  if (Number.isFinite(v) && v >= 0) {
    state = normalizeConfig({ ...state, invoiceAmount: v });
    saveState();
    render();
  }
};
el('invoiceAmt').onblur = () => { el('invoiceAmt').value = String(state.invoiceAmount); };

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = computeBasPrep(state);
  const statusText = state.gstRegistered ? t.gstRegBtn : t.gstUnregBtn;
  const netGstText = res.netGst >= 0
    ? t.boxNetGstPay.replace('{amt}', formatAud(res.netGst))
    : t.boxNetGstRef.replace('{amt}', formatAud(-res.netGst));
  const paygModeText = state.paygMode === 'auto'
    ? `Auto FY25-26, ${res.effectivePaygRate.toFixed(1)}%`
    : `${res.effectivePaygRate.toFixed(1)}%`;
  const totalText = res.netBasAndPayg < 0
    ? t.boxNetGstRef.replace('{amt}', formatAud(res.netRefund))
    : formatAud(res.totalSetAside);

  const text = t.summaryTemplate
    .replace('{quarter}', res.quarterInfo.label)
    .replace('{period}', res.quarterInfo.period)
    .replace('{due}', res.quarterInfo.due)
    .replace('{status}', statusText)
    .replace('{sales}', formatAud(res.g1Sales))
    .replace('{b1a}', formatAud(res.label1A))
    .replace('{b1b}', formatAud(res.label1B))
    .replace('{netGst}', netGstText)
    .replace('{paygMode}', paygModeText)
    .replace('{payg}', formatAud(res.paygReserve))
    .replace('{total}', totalText)
    .replace('{annual}', formatAud(res.annualisedTurnover));

  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Global keyboard shortcut '?' to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
