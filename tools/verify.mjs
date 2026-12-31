import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v003');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="en"[^>]*\bdata-region="AU"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msSetAsideVal"/);
  assert.match(html, /id="msNetGstVal"/);
  assert.match(html, /id="msPaygVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Bilingual en + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const enKeys = Object.keys(messages.en).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(zhKeys, enKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages.en[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
});

test('T1-URGENT statutory regression guards: FY 2026-27 15% bracket, Medicare shade-in ($28,011-$35,014), & exact HALF_UP 1/11th GST', () => {
  // FY 2026-27 15% bracket ($18,201-$45,000) + Medicare shade-in at $30,000
  const shade = calc.computeAuAbnBas({
    ...BASE_DEFAULTS,
    gstStatus: 'unregistered',
    gstInclusiveSalesAud: '7500.00',
    gstInclusivePurchasesAud: '0.00'
  }, { evaluationDate: '2026-09-01' });
  assert.equal(shade.ok, true);
  assert.equal(shade.annualIncomeTaxAud, 107000, 'FY 2026-27 15% bracket: (30000-18200)*15% - 700 LITO = $1,070.00');
  assert.equal(shade.annualMedicareLevyAud, 19890, 'FY 2026-27 single Medicare shade-in: (30000-28011)*10% = $198.90');
  assert.equal(shade.paygReserveAud, 31723, 'Quarterly Auto PAYG = round2(1268.90 / 4) = $317.23');

  // Exact HALF_UP cent rounding on 1/11th GST ($100.00 -> $9.09, $100.05 -> $9.10)
  const rDown = calc.computeAuAbnBas({ ...BASE_DEFAULTS, gstInclusiveSalesAud: '100.00', gstInclusivePurchasesAud: '0.00' }, { evaluationDate: '2026-09-01' });
  assert.equal(rDown.gstCollectedAud, 909);
  const rUp = calc.computeAuAbnBas({ ...BASE_DEFAULTS, invoiceMode: 'inc', invoiceAmountAud: '100.05' }, { evaluationDate: '2026-09-01' });
  assert.equal(rUp.invoiceGstAud, 910);

  // Rideshare $0 threshold mandatory
  const ride = calc.computeAuAbnBas({ ...BASE_DEFAULTS, businessType: 'rideshare', annualTurnoverAud: '10000.00' }, { evaluationDate: '2026-09-01' });
  assert.equal(ride.gstThresholdAud, 0);
  assert.equal(ride.gstRequired, true);
});

test('All 34 independent-hand-calculation Oracles match BOTH computeAuAbnBas AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeAuAbnBas(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects negatives, grouped/3-decimal AUD, over-max, malformed dates, and out-of-window dates', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, annualTurnoverAud: '-0.01' }, '2026-09-01'],
    [{ ...BASE_DEFAULTS, annualTurnoverAud: '75,000.00' }, '2026-09-01'],
    [{ ...BASE_DEFAULTS, annualTurnoverAud: '75000.123' }, '2026-09-01'],
    [{ ...BASE_DEFAULTS, gstInclusiveSalesAud: '-1.00' }, '2026-09-01'],
    [{ ...BASE_DEFAULTS, gstInclusivePurchasesAud: '5000000.01' }, '2026-09-01'],
    [{ ...BASE_DEFAULTS, customPaygRatePct: '50.01' }, '2026-09-01'],
    [{ ...BASE_DEFAULTS, invoiceAmountAud: '11,000.00' }, '2026-09-01'],
    [{ ...BASE_DEFAULTS, invoiceAmountAud: '11000.999' }, '2026-09-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2025-06-30'],
    [{ ...BASE_DEFAULTS }, '2027-07-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computeAuAbnBas(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('au-abn-bas', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/au-abn-bas/');
  assert.equal(shell.getCleanShareUrl('au-abn-bas', { protocol: 'https:', origin: 'https://example.test', pathname: '/au-abn-bas/' }), 'https://example.test/au-abn-bas/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, annualTurnoverAud: '-5.00' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computeAuAbnBas(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});
