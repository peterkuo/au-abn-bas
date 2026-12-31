# LAW-SPEC: Australia ATO GST (10%) & BAS Sole Trader Calculator (`au-abn-bas`)

## 1. Metadata & Effective Window
- **App Slug**: `au-abn-bas`
- **Jurisdiction**: Australia (AU — Australian Taxation Office / ATO)
- **Statute / Scheme**: A New Tax System (Goods and Services Tax) Act 1999 (10% GST, 1/11th inclusive extraction, A$75,000 / A$150,000 / A$0 registration thresholds), Quarterly BAS Net GST (Labels 1A & 1B), and FY 2026–27 Resident Individual Income Tax (Treasury Laws Amendment (Tax Cuts) Act 2025 — 15% bracket from 1 July 2026), LITO & 2% Medicare Levy (PAYG Reserve)
- **Active Law Window**: `2026-07-01` to `2027-06-30`
- **Review Due (`reviewDue`)**: `2027-06-01`
- **Currency & Rounding**: AUD (A$); exact integer cents rounded half-up to 2 decimal places (`HALF_UP` / `r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Australian Taxation Office (ATO) | Registering for GST (A$75,000 Turnover Threshold, A$150,000 Non-Profit, Ride-Sourcing Mandatory from A$0) | https://www.ato.gov.au/businesses-and-organisations/gst-excise-and-indirect-taxes/gst/registering-for-gst |
| S2 | Australian Taxation Office (ATO) | Business Activity Statements (BAS) & PAYG Instalments | https://www.ato.gov.au/businesses-and-organisations/preparing-lodging-and-paying/business-activity-statements-bas |
| S3 | Australian Taxation Office (ATO) | Tax Rates — Australian Resident (FY 2026–27: 0% to $18,200; 15% $18,201–$45,000; 30% $45,001–$135,000; 37% $135,001–$190,000; 45% >$190,000) | https://www.ato.gov.au/tax-rates-and-codes/tax-rates-australian-residents |
| S4 | Australian Taxation Office (ATO) | Medicare Levy & Low-Income Thresholds (2% standard; single shade-in $28,011–$35,014) | https://www.ato.gov.au/individuals-and-families/medicare-and-private-health-insurance/medicare-levy/medicare-levy-reduction-for-low-income-earners |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `gstStatus` | enum | `registered`, `unregistered` | `registered` | When `unregistered`, Label 1A and 1B GST are A$0.00. |
| `businessType` | enum | `general`, `nonprofit`, `rideshare` | `general` | Determines mandatory GST registration threshold (`A$75,000`, `A$150,000`, or `A$0` mandatory). |
| `annualTurnoverAud` | money | `0.00..20000000.00` | `90000.00` | Projected or current annual ex-GST turnover (`<= 2` decimals, ungrouped, non-negative). |
| `gstInclusiveSalesAud` | money | `0.00..5000000.00` | `22000.00` | Quarterly GST-inclusive taxable sales (Label G1) when registered (`1A = round2(sales / 11)`). |
| `gstInclusivePurchasesAud` | money | `0.00..5000000.00` | `5500.00` | Quarterly GST-inclusive creditable purchases when registered (`1B = round2(purchases / 11)`). |
| `paygMode` | enum | `auto`, `custom` | `auto` | `auto` applies FY 2026–27 resident income tax + LITO + 2% Medicare levy on annualised net profit; `custom` applies `customPaygRatePct` to ex-GST sales (ATO Label T1). |
| `customPaygRatePct` | decimal | `0.00..50.00` | `15.00` | Custom ATO PAYG instalment rate (% of ex-GST sales, `<= 2` decimals). |
| `invoiceMode` | enum | `inc`, `ex` | `inc` | Quick GST extractor direction (`inc` = extract 1/11th GST; `ex` = add 10% GST). |
| `invoiceAmountAud` | money | `0.00..10000000.00` | `11000.00` | Invoice or quote amount in AUD (`<= 2` decimals, ungrouped, non-negative). |

### 3.2 Core Statutory Constants (FY 2026–27, S1–S4)
1. **GST Rate**: **`10%`** (`gstOnExcl = round2(excl * 0.10)`; `gstInIncl = round2(incl / 11)`).
2. **Registration Thresholds**: **`A$75,000`** general businesses, **`A$150,000`** non-profit bodies, **`A$0`** mandatory for taxi/ride-sourcing (S1).
3. **Net BAS GST Payable**: `netGstPayableAud = gstCollectedAud - gstCreditsAud` (negative = ATO GST refund) (S2).
4. **FY 2026–27 Resident Individual Income Tax (S3)**:
   - `$0 – $18,200`: `0%`
   - `$18,201 – $45,000`: **`15%`** (statutory reduction from 16% effective 1 July 2026; max `$4,020.00`)
   - `$45,001 – $135,000`: `$4,020 + 30%` over `$45,000` (max `$31,020.00`)
   - `$135,001 – $190,000`: `$31,020 + 37%` over `$135,000` (max `$51,370.00`)
   - `> $190,000`: `$51,370 + 45%` over `$190,000`
5. **Low Income Tax Offset (LITO, S3)**:
   - `<= $37,500`: `$700.00`
   - `$37,501 – $45,000`: `$700 - 5% * (income - $37,500)` (`$325.00` at `$45,000`)
   - `$45,001 – $66,667`: `max(0, $325 - 1.5% * (income - $45,000))` (`$0.00` at `$66,667`)
6. **Medicare Levy (Single Low-Income Shade-In, S4)**:
   - `<= $28,011`: `$0.00`
   - `$28,011 – $35,014`: `min(round2(income * 2%), round2((income - 28011) * 10%))`
   - `> $35,014`: `round2(income * 2%)`

### 3.3 Exact Calculation Algorithm
```text
gstThresholdAud = (businessType == "general") ? 75000 : (businessType == "nonprofit" ? 150000 : 0)
gstRequired = (businessType == "rideshare") || (annualTurnoverAud >= gstThresholdAud)
thresholdHeadroomAud = gstThresholdAud - annualTurnoverAud

gstCollectedAud = (gstStatus == "registered") ? round2(gstInclusiveSalesAud / 11) : 0
gstCreditsAud = (gstStatus == "registered") ? round2(gstInclusivePurchasesAud / 11) : 0
netGstPayableAud = gstCollectedAud - gstCreditsAud

salesExGstAud = gstInclusiveSalesAud - gstCollectedAud
purchasesExGstAud = gstInclusivePurchasesAud - gstCreditsAud
quarterlyNetProfitAud = salesExGstAud - purchasesExGstAud
annualisedProfitAud = max(0, quarterlyNetProfitAud * 4)

rawAnnualTax = progressiveTaxFY2627(annualisedProfitAud)
lito = litoFY2627(annualisedProfitAud)
annualIncomeTaxAud = max(0, rawAnnualTax - lito)
annualMedicareLevyAud = medicareLevySingleFY2627(annualisedProfitAud)
annualTotalTaxAud = annualIncomeTaxAud + annualMedicareLevyAud

paygReserveAud = (paygMode == "auto")
  ? round2(annualTotalTaxAud / 4)
  : round2(salesExGstAud * customPaygRatePct / 100)

netBasAndPaygAud = netGstPayableAud + paygReserveAud
totalSetAsideAud = max(0, netBasAndPaygAud)
netRefundAud = max(0, -netBasAndPaygAud)
quarterlyNetKeepAud = quarterlyNetProfitAud - paygReserveAud

// Quick 1/11 GST Extractor
if invoiceMode == "ex":
  invoiceExGstAud = invoiceAmountAud
  invoiceGstAud = round2(invoiceAmountAud * 0.10)
  invoiceIncGstAud = invoiceExGstAud + invoiceGstAud
else:
  invoiceIncGstAud = invoiceAmountAud
  invoiceGstAud = round2(invoiceAmountAud / 11)
  invoiceExGstAud = invoiceIncGstAud - invoiceGstAud
```

## 4. Independent Ground-Truth Spot Checks (7 Cases)
1. **Case 1 (Excl A$10,000 -> 10% GST = A$1,000, Gross A$11,000)**: `invoiceMode="ex", invoiceAmountAud=10000.00 -> invoiceGstAud=1000.00, invoiceIncGstAud=11000.00` (S1).
2. **Case 2 (Incl A$11,000 -> GST = 11000 / 11 = A$1,000, Net A$10,000)**: `invoiceMode="inc", invoiceAmountAud=11000.00 -> invoiceGstAud=1000.00, invoiceExGstAud=10000.00` (S1).
3. **Case 3 (Sales incl A$22,000, Purchases incl A$5,500 -> Collected A$2,000 - Credits A$500 = Net BAS A$1,500; Auto PAYG FY 2026–27 on A$60,000 annualised profit = A$2,405)**: `gstCollectedAud=2000.00, gstCreditsAud=500.00, netGstPayableAud=1500.00, annualIncomeTaxAud=8420.00, annualMedicareLevyAud=1200.00, paygReserveAud=2405.00, totalSetAsideAud=3905.00` (S2, S3, S4).
4. **Case 4 (Annual turnover A$75,000 exact, general business -> Mandatory GST registration)**: `businessType="general", annualTurnoverAud=75000.00 -> gstRequired=true, thresholdHeadroomAud=0.00` (S1).
5. **Case 5 (Annual turnover A$60,000 general business -> Optional GST registration)**: `businessType="general", annualTurnoverAud=60000.00 -> gstRequired=false, thresholdHeadroomAud=15000.00` (S1).
6. **Case 6 (FY 2026–27 15% bracket + Medicare shade-in at A$30,000 annualised profit)**: `gstStatus="unregistered", gstInclusiveSalesAud=7500.00, gstInclusivePurchasesAud=0.00 -> annualisedProfitAud=30000.00, rawTax=1770.00, lito=700.00, annualIncomeTaxAud=1070.00, annualMedicareLevyAud=198.90, paygReserveAud=317.23` (S3, S4).
7. **Case 7 (Ride-sourcing A$10,000 turnover -> Mandatory GST registration from A$0)**: `businessType="rideshare", annualTurnoverAud=10000.00 -> gstThresholdAud=0.00, gstRequired=true` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Australia ATO 10% GST, A$75,000 registration threshold, and BAS 1A/1B net calculation across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T2-B1 | `implementation-bug` | Runtime Auto PAYG helper hardcoded FY 2025–26 16% bracket, FY 2025–26 Medicare shade-in/labels, and unrounded 1/11 floats. | S1, S2 |
| 2026-12-31 | calculator-kit-v1.2-upgrade | `verified-enacted-in-force` | Upgraded to calculator-kit v1.2 single-source-of-truth DAG; updated Auto PAYG to FY 2026–27 15% bracket ($18,201–$45,000), LITO, and single Medicare shade-in ($28,011–$35,014), exact HALF_UP cent rounding on 1/11th GST, and 34 independent hand-calculated Oracles. | S1, S2, S3, S4 |
