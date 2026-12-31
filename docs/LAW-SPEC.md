# LAW-SPEC: Australia ATO GST (10%) & BAS Sole Trader Calculator (`au-abn-bas`)

## 1. Metadata & Effective Window
- **App Slug**: `au-abn-bas`
- **Jurisdiction**: Australia (AU — Australian Taxation Office / ATO)
- **Statute / Scheme**: A New Tax System (Goods and Services Tax) Act 1999 — 10% GST Rate, A$75,000 Mandatory Registration Threshold (A$0 Ride-Sourcing), & Quarterly BAS Net GST Calculation
- **Active Law Window**: `2026-07-01` to `2027-06-30`
- **Review Due (`reviewDue`)**: `2027-06-01`
- **Currency & Rounding**: AUD (A$); rounded half-up to 2 decimal places (`r2`, or whole dollars on BAS labels G1/1A/1B).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Australian Taxation Office (ATO) | Registering for GST (A$75,000 Turnover Threshold, A$150,000 Non-Profit, Ride-Sourcing Mandatory) | https://www.ato.gov.au/businesses-and-organisations/gst-excise-and-indirect-taxes/gst/registering-for-gst |
| S2 | Australian Taxation Office (ATO) | Business Activity Statements (BAS) & PAYG Instalments Thresholds | https://www.ato.gov.au/businesses-and-organisations/preparing-lodging-and-paying/business-activity-statements-bas |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `annualTurnoverAud` | number | `>= 0` | `90000` | Projected or current annual GST turnover (`>= A$75,000` requires GST registration). |
| `gstInclusiveSalesAud` | number | `>= 0` | `22000` | Quarterly GST-inclusive taxable sales (`1A GST collected = sales / 11`). |
| `gstInclusivePurchasesAud` | number | `>= 0` | `5500` | Quarterly GST-inclusive creditable business purchases (`1B GST credit = purchases / 11`). |

### 3.2 Core Statutory Constants (FY 2026–27, S1, S2)
1. **GST Rate**: **`10%`** (`gstOnExcl = excl * 0.10`; `gstInIncl = incl / 11`).
2. **Registration Threshold**: **`A$75,000`** general businesses (`A$150,000` non-profits; `A$0` taxi/ride-sourcing).
3. **Net BAS GST Payable**: `netGstPayable = round2(gstCollected - gstCredits)` (negative = ATO refund).

### 3.3 Exact Calculation Algorithm
```text
gstRequired = (annualTurnoverAud >= 75000)
gstCollected = round2(gstInclusiveSalesAud / 11)
gstCredits = round2(gstInclusivePurchasesAud / 11)
netGstPayable = round2(gstCollected - gstCredits)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Excl A$10,000 -> 10% GST = A$1,000, Gross A$11,000)**: `exclAmount=10000, gst=1000, inclAmount=11000` (S1).
2. **Case 2 (Incl A$11,000 -> GST = 11000 / 11 = A$1,000, Net A$10,000)**: `gstInclusiveSalesAud=11000, gstCollected=1000, netSales=10000` (S1).
3. **Case 3 (Sales incl A$22,000, Purchases incl A$5,500 -> Collected A$2,000 - Credits A$500 = Net BAS A$1,500)**: `gstInclusiveSalesAud=22000, gstInclusivePurchasesAud=5500, gstCollected=2000, gstCredits=500, netGstPayable=1500` (S2).
4. **Case 4 (Annual turnover A$75,000 exact -> Mandatory GST registration)**: `annualTurnoverAud=75000, gstRequired=true` (S1).
5. **Case 5 (Annual turnover A$60,000 general business -> Optional GST registration)**: `annualTurnoverAud=60000, gstRequired=false` (S1).

## 5. Uncertainties & Open Questions
- **Runtime OUTDATED_YEAR (MED)**: Core 10% GST, A$75k threshold, 1/11 BAS formulas, and all 5 spot checks match FY 2026-27, but Auto PAYG tax helper hardcodes FY 2025-26 Medicare levy shade-in $28,011-$35,013 (`calc.js:57,80-86`), UI/copy stamp FY 2025-26, and `calc.js` omits `round2` on raw 1/11 floats.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Australia ATO 10% GST, A$75,000 registration threshold, and BAS 1A/1B net calculation across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T2-B1 | `implementation-bug` | Runtime Auto PAYG helper hardcodes FY 2025-26 Medicare shade-in and FY 2025-26 labels; kept as DRAFT (MED priority). | S1, S2 |
