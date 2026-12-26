'use strict';

// Australia ABN GST & BAS Prep engine (ATO FY2025-2026 rules).
// Monetary values are in AUD ($).
const GST_THRESHOLD = 75000;
const GST_NEAR_THRESHOLD = 60000;
const GST_RATE = 0.1;

const QUARTERS = Object.freeze({
  Q1: Object.freeze({ id: 'Q1', label: 'Q1', period: 'Jul–Sep', due: '28 Oct' }),
  Q2: Object.freeze({ id: 'Q2', label: 'Q2', period: 'Oct–Dec', due: '28 Feb' }),
  Q3: Object.freeze({ id: 'Q3', label: 'Q3', period: 'Jan–Mar', due: '28 Apr' }),
  Q4: Object.freeze({ id: 'Q4', label: 'Q4', period: 'Apr–Jun', due: '28 Jul' })
});

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeConfig(input = {}) {
  const gstRegistered = input.gstRegistered !== false;
  const quarter = Object.hasOwn(QUARTERS, input.quarter) ? input.quarter : 'Q1';
  const qSales = clampNumber(input.qSales, 0, 2000000, 27500);
  const qExpenses = clampNumber(input.qExpenses, 0, 2000000, 5500);
  const paygMode = input.paygMode === 'custom' ? 'custom' : 'auto';
  const paygRate = clampNumber(input.paygRate, 0, 50, 15);
  const invoiceAmount = clampNumber(input.invoiceAmount, 0, 10000000, 1100);
  const invoiceMode = input.invoiceMode === 'ex' ? 'ex' : 'inc';
  return {
    gstRegistered,
    quarter,
    qSales,
    qExpenses,
    paygMode,
    paygRate,
    invoiceAmount,
    invoiceMode
  };
}

// Extract 1/11 GST from a GST-inclusive price, or add 10% to a GST-exclusive quote.
function extractGst(amount, mode = 'inc') {
  const a = clampNumber(amount, 0, 10000000, 0);
  const m = mode === 'ex' ? 'ex' : 'inc';
  if (m === 'ex') {
    const exGst = a;
    const gst = a * GST_RATE;
    const incGst = exGst + gst;
    return { incGst, exGst, gst, mode: m };
  }
  const incGst = a;
  const gst = a / 11;
  const exGst = a - gst;
  return { incGst, exGst, gst, mode: m };
}

// FY2025-26 Australian resident individual income tax (Stage 3 rates) + LITO + 2% Medicare levy.
function computeAnnualIncomeTaxAU(annualTaxable) {
  const income = Math.max(0, Number(annualTaxable) || 0);
  let rawTax = 0;
  if (income <= 18200) {
    rawTax = 0;
  } else if (income <= 45000) {
    rawTax = (income - 18200) * 0.16;
  } else if (income <= 135000) {
    rawTax = 4288 + (income - 45000) * 0.30;
  } else if (income <= 190000) {
    rawTax = 31288 + (income - 135000) * 0.37;
  } else {
    rawTax = 51638 + (income - 190000) * 0.45;
  }

  let lito = 0;
  if (income <= 37500) {
    lito = 700;
  } else if (income <= 45000) {
    lito = Math.max(0, 700 - (income - 37500) * 0.05);
  } else if (income <= 66667) {
    lito = Math.max(0, 325 - (income - 45000) * 0.015);
  }
  const incomeTax = Math.max(0, rawTax - lito);

  // Standard 2% Medicare levy with single low-income shade-in ($27,222 - $34,027).
  let medicareLevy = 0;
  if (income > 27222) {
    if (income <= 34027) {
      medicareLevy = Math.min(income * 0.02, (income - 27222) * 0.10);
    } else {
      medicareLevy = income * 0.02;
    }
  }

  const totalTax = incomeTax + medicareLevy;
  const effectiveRate = income > 0 ? (totalTax / income) * 100 : 0;
  return {
    taxableIncome: income,
    incomeTax,
    lito,
    medicareLevy,
    totalTax,
    effectiveRate
  };
}

function computeBasPrep(input = {}) {
  const cfg = normalizeConfig(input);
  const qInfo = QUARTERS[cfg.quarter];

  // When GST-registered, sales & expenses entered are GST-inclusive (extract 1/11).
  // When not registered, GST is not charged or claimed (1A = 0, 1B = 0).
  const label1A = cfg.gstRegistered ? cfg.qSales / 11 : 0;
  const label1B = cfg.gstRegistered ? cfg.qExpenses / 11 : 0;
  const netGst = label1A - label1B;

  const salesExGst = cfg.qSales - label1A;
  const expensesExGst = cfg.qExpenses - label1B;
  const quarterlyNetProfit = salesExGst - expensesExGst;

  // ATO defines the $75,000 GST registration threshold using GST turnover (ex-GST business income).
  const annualisedTurnover = salesExGst * 4;
  const thresholdHeadroom = GST_THRESHOLD - annualisedTurnover;
  const thresholdPct = (annualisedTurnover / GST_THRESHOLD) * 100;
  let thresholdStatus = 'safe';
  if (annualisedTurnover >= GST_THRESHOLD) thresholdStatus = 'over';
  else if (annualisedTurnover >= GST_NEAR_THRESHOLD) thresholdStatus = 'near';

  const annualProfit = Math.max(0, quarterlyNetProfit * 4);
  const annualTaxInfo = computeAnnualIncomeTaxAU(annualProfit);
  let paygReserve = 0;
  let effectivePaygRate = 0;
  if (cfg.paygMode === 'auto') {
    paygReserve = annualTaxInfo.totalTax / 4;
    effectivePaygRate = salesExGst > 0 ? (paygReserve / salesExGst) * 100 : 0;
  } else {
    effectivePaygRate = cfg.paygRate;
    paygReserve = salesExGst * (cfg.paygRate / 100);
  }

  const netBasAndPayg = netGst + paygReserve;
  const totalSetAside = Math.max(0, netBasAndPayg);
  const netRefund = Math.max(0, -netBasAndPayg);
  const netKeep = quarterlyNetProfit - paygReserve;
  const invoice = extractGst(cfg.invoiceAmount, cfg.invoiceMode);

  return {
    config: cfg,
    quarterInfo: qInfo,
    g1Sales: cfg.qSales,
    label1A,
    label1B,
    netGst,
    salesExGst,
    expensesExGst,
    quarterlyNetProfit,
    annualisedTurnover,
    thresholdHeadroom,
    thresholdPct,
    thresholdStatus,
    paygReserve,
    effectivePaygRate,
    annualTaxInfo,
    netBasAndPayg,
    totalSetAside,
    netRefund,
    netKeep,
    invoice
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    GST_THRESHOLD,
    GST_NEAR_THRESHOLD,
    QUARTERS,
    normalizeConfig,
    extractGst,
    computeAnnualIncomeTaxAU,
    computeBasPrep
  };
}
