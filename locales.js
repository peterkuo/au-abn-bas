'use strict';

// (A)-class Australia-specific app: UI supports English (en).
// Unsupported primary browser languages fall back to English per webapp-kit/languages.md.
const messages = {
  "en": {
    "name": "English",
    "appTitle": "AU ABN GST & BAS Prep",
    "regionBadge": "AU Only",
    "language": "Language",
    "auto": "Automatic",
    "help": "Help & ATO Rules",
    "close": "Close",
    "share": "Share",
    "shareCopied": "Link copied.",
    "shareFailed": "Unable to share or copy the link.",
    "heroLabelPayable": "Quarterly ATO & Tax Set-Aside",
    "heroLabelRefund": "Estimated Net ATO Refund",
    "heroSubGstPayg": "Net GST {gst} (1A−1B) · PAYG Reserve {payg}",
    "heroSubNoGst": "Not GST-registered · PAYG Reserve {payg}",
    "statusBelow": "Below $75k threshold",
    "statusNear": "Approaching $75k",
    "statusOver": "GST threshold $75k+",
    "thresholdLabel": "Annualised GST turnover vs $75,000",
    "thresholdHeadroom": "{amt} below $75k",
    "thresholdOverBy": "{amt} over $75k",
    "quarterLabel": "BAS Quarter",
    "dueText": "Due {due}",
    "gstStatusLabel": "GST registration status",
    "gstRegBtn": "Registered for GST (1/11 BAS)",
    "gstUnregBtn": "Not Registered (< $75k check)",
    "salesLabelReg": "Quarterly sales (inc. GST · G1)",
    "salesLabelUnreg": "Quarterly gross income (no GST)",
    "salesSubReg": "Ex-GST (T1): {ex} · 1A GST (1/11): {gst}",
    "salesSubUnreg": "No GST charged · Annualised: {ann}",
    "expLabelReg": "Quarterly expenses w/ GST",
    "expLabelUnreg": "Quarterly business expenses",
    "expSubReg": "Ex-GST: {ex} · 1B Credit (1/11): {gst}",
    "expSubUnreg": "Net profit before tax: {profit}",
    "paygLabel": "PAYG instalment / tax reserve",
    "paygAuto": "Auto (FY25–26)",
    "paygCustomLabel": "Custom %",
    "paygSubAuto": "FY25–26 Stage 3 + 2% Medicare (~{rate}% of sales) · {amt}/qtr",
    "paygSubCustom": "{rate}% of ex-GST sales (ATO Label T1) · {amt}/qtr",
    "invoiceTitle": "Quick 1/11 GST Extractor",
    "invoiceInc": "Inc. GST → 1/11",
    "invoiceEx": "Ex. GST → +10%",
    "invoiceOutInc": "GST (1/11): {gst} · Ex-GST: {ex}",
    "invoiceOutEx": "GST (+10%): {gst} · Inc-GST: {inc}",
    "basTitle": "Quarterly BAS & Cash Split",
    "legendKeep": "Net keep",
    "legendExpenses": "Expenses",
    "legendGst": "Net GST",
    "legendPayg": "PAYG reserve",
    "box1A": "1A · GST on sales",
    "box1B": "1B · GST credits",
    "boxNetGst": "Net GST (1A − 1B)",
    "boxNetGstPay": "{amt} payable",
    "boxNetGstRef": "{amt} refund",
    "boxNetKeep": "After-tax keep",
    "copySummary": "Copy BAS summary",
    "reset": "Reset",
    "copied": "BAS summary copied to clipboard.",
    "copyFallback": "Copy failed. Please select and copy from screen.",
    "resetDone": "Inputs reset.",
    "undo": "Undo",
    "disclaimerShort": "Local estimate only (Australia ATO FY2025–2026 rules). Not official tax, BAS, or financial advice.",
    "rulesHeading": "2025–2026 ATO Constants & Formulas",
    "rulesBody": "1/11 GST rule: Australia's 10% GST equals 1/11 of a GST-inclusive amount (Label 1A on sales, Label 1B on eligible business purchases). Registration threshold: $75,000 annual GST turnover (ex-GST gross business income; $150,000 for non-profits; $0 mandatory for taxi/ride-sourcing). Auto PAYG estimates FY2025–26 Stage 3 resident tax brackets + LITO + 2% Medicare levy on annualised net profit.",
    "regionHeading": "Applicable Region & Disclaimer",
    "regionNotice": "Built strictly for Australian (AU) ABN sole traders. Calculations run 100% locally in your browser with zero data upload. Figures are estimates only—not registered BAS/tax agent, legal, or financial advice. Verify final lodgement boxes in ATO Online Services or with a registered agent.",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "The HTML file never updates itself, even online. Download it again for a newer version.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "moreApps": "More apps by TaiOne ↗",
    "moreAppsAria": "More apps by TaiOne (opens in a new tab)",
    "feedback": "Report issue / suggestion / wish",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online.",
    "summaryTemplate": "AU ABN GST & BAS Prep ({quarter} {period}, Due {due})\nStatus: {status}\nG1 Sales: {sales} | 1A GST: {b1a} | 1B Credits: {b1b}\nNet BAS GST: {netGst}\nPAYG Tax Reserve ({paygMode}): {payg}\nTotal Quarterly Set-Aside: {total}\nEst. Annualised Turnover: {annual} (vs $75,000 threshold)"
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const [base] = String(tag).toLowerCase().replaceAll('_', '-').split('-');
  if (Object.hasOwn(messages, base)) return base;
}

function detectLanguage(preferences, language) {
  const primary = preferences?.[0] || language;
  return matchLanguage(primary) || 'en';
}

if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
