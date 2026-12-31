/* Auto-generated single-engine calc.js by webapp-kit/tools/compile-calc.mjs (v1.2).
 * Source of truth: tools/calculator-kit/descriptor.json -> calc-descriptor.js + calc-kit.js.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.auAbnBasCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, (root) => {
  'use strict';

  const CK = (typeof module === 'object' && module.exports)
    ? require('./calc-kit.js')
    : root.CalculatorKit;
  const DESC = (typeof module === 'object' && module.exports)
    ? require('./calc-descriptor.js')
    : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('au-abn-bas: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    ruleSetId: "au-abn-bas-fy2627",
    region: "AU",
    taxYear: 2026,
    effectiveFrom: "2026-07-01",
    effectiveTo: "2027-06-30",
    reviewDue: "2027-06-01",
    authority: "Australian Taxation Office (ATO)",
    officialUrl: "https://www.ato.gov.au/businesses-and-organisations/gst-excise-and-indirect-taxes/gst/registering-for-gst",
    currency: "AUD",
    timeZone: "Australia/Sydney"
  });

  const STORAGE_KEYS = Object.freeze({
    stateV2: 'au-abn-bas-state-v2',
    mirrorV2: 'au-abn-bas-mirror-v2',
    optIn: 'au-abn-bas-optin-v2',
    optInGen: 'au-abn-bas-optingen-v2',
    lang: 'au-abn-bas-lang-v1'
  });

  const DEFAULTS = Object.freeze({
  "gstStatus": "registered",
  "businessType": "general",
  "annualTurnoverAud": "90000.00",
  "gstInclusiveSalesAud": "22000.00",
  "gstInclusivePurchasesAud": "5500.00",
  "paygMode": "auto",
  "customPaygRatePct": "15.00",
  "invoiceMode": "inc",
  "invoiceAmountAud": "11000.00"
});

  const PRESETS = Object.freeze({
  "standardBas": {
    "gstStatus": "registered",
    "businessType": "general",
    "annualTurnoverAud": "90000.00",
    "gstInclusiveSalesAud": "22000.00",
    "gstInclusivePurchasesAud": "5500.00",
    "paygMode": "auto",
    "customPaygRatePct": "15.00",
    "invoiceMode": "inc",
    "invoiceAmountAud": "11000.00"
  },
  "belowThreshold": {
    "gstStatus": "unregistered",
    "businessType": "general",
    "annualTurnoverAud": "60000.00",
    "gstInclusiveSalesAud": "15000.00",
    "gstInclusivePurchasesAud": "3000.00",
    "paygMode": "auto",
    "customPaygRatePct": "15.00",
    "invoiceMode": "ex",
    "invoiceAmountAud": "10000.00"
  },
  "rideshareBas": {
    "gstStatus": "registered",
    "businessType": "rideshare",
    "annualTurnoverAud": "44000.00",
    "gstInclusiveSalesAud": "11000.00",
    "gstInclusivePurchasesAud": "2200.00",
    "paygMode": "auto",
    "customPaygRatePct": "12.00",
    "invoiceMode": "inc",
    "invoiceAmountAud": "110.00"
  },
  "gstRefundQuarter": {
    "gstStatus": "registered",
    "businessType": "general",
    "annualTurnoverAud": "80000.00",
    "gstInclusiveSalesAud": "11000.00",
    "gstInclusivePurchasesAud": "33000.00",
    "paygMode": "custom",
    "customPaygRatePct": "0.00",
    "invoiceMode": "inc",
    "invoiceAmountAud": "5500.00"
  }
});

  const DEFAULT_EVAL_DATE = '2026-06-01';

  function createDefaultRuntimeState() {
    return { ...DEFAULTS };
  }

  function normalizeOutputVal(v) {
    if (typeof v === 'bigint') {
      const n = Number(v);
      return Number.isSafeInteger(n) ? n : v.toString();
    }
    return v;
  }

  function evaluate(input, options) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      return { ok: false, reason: 'invalid-input', errorField: null, errors: [] };
    }
    const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
      ? options.evaluationDate
      : DEFAULT_EVAL_DATE;

    const res = engine.evaluate(input, { evaluationDate: evalDate });
    if (!res || !res.actionsAllowed) {
      const firstErr = Array.isArray(res?.errors) && res.errors.length ? res.errors[0] : null;
      return {
        ok: false,
        reason: res?.reason || firstErr?.code || 'validation-error',
        errorField: res?.errorField || firstErr?.field || (res?.reason === 'invalid-evaluation-date' ? 'evaluationDate' : null),
        errors: res?.errors || []
      };
    }

    const out = {
      ok: true,
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate
    };
    for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
      out[k] = normalizeOutputVal(v);
    }
    return out;
  }

  function evaluateRuntimeWithDrafts(state, drafts, options) {
    const merged = { ...(state || DEFAULTS), ...(drafts || {}) };
    return evaluate(merged, options);
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    for (const k of Object.keys(DEFAULTS)) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
      if (typeof raw[k] !== 'string' && typeof raw[k] !== 'number') return false;
    }
    return evaluate(raw).ok === true;
  }

  return Object.freeze({
    LAW_META,
    STORAGE_KEYS,
    DEFAULTS,
    PRESETS,
    DEFAULT_EVAL_DATE,
    createDefaultRuntimeState,
    isValidStateV2,
    compute: evaluate,
    computeAuAbnBas: evaluate,
    evaluateRuntimeWithDrafts
  });
});
