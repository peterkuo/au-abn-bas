'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "au-abn-bas",
  "revision": "1.2.0",
  "mode": "production",
  "templates": [
    "A",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "AU",
    "jurisdiction": "AU-Federal-ATO",
    "taxYear": 2026,
    "effectiveFrom": "2026-07-01",
    "effectiveTo": "2027-06-30",
    "reviewDue": "2027-06-01",
    "authority": "Australian Taxation Office (ATO)",
    "officialUrl": "https://www.ato.gov.au/businesses-and-organisations/gst-excise-and-indirect-taxes/gst/registering-for-gst",
    "checkedAt": "2026-12-31",
    "timeZone": "Australia/Sydney",
    "sources": [
      "ATO — Registering for GST (10% GST, 1/11th inclusive extraction, A$75,000 general, A$150,000 non-profit, A$0 taxi/ride-sourcing)",
      "ATO — Business Activity Statements (BAS Labels G1, 1A, 1B) & PAYG Instalments",
      "ATO — Resident Individual Income Tax Rates FY 2026-27 (0% to $18,200; 15% $18,201-$45,000; 30% $45,001-$135,000; 37% $135,001-$190,000; 45% >$190,000) + LITO",
      "ATO — Medicare Levy 2% & Single Low-Income Shade-In ($28,011-$35,014)"
    ],
    "exclusions": [
      "Assumes Australian tax resident single individual sole trader with standard taxable supplies; excludes GST-free exports, input-taxed supplies, family/SAPTO Medicare thresholds, and HECS/HELP repayments"
    ],
    "assumptions": [
      "All AUD monetary values use exact integer cents rounded half-up (HALF_UP / r2) per ATO BAS and FY 2026-27 PAYG rules"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "au-abn-bas-fy2627",
      "from": "2026-07-01",
      "toExclusive": "2027-07-01",
      "paramsRef": "auFy2627"
    },
    {
      "id": "au-abn-bas-fy2526",
      "from": "2025-07-01",
      "toExclusive": "2026-07-01",
      "paramsRef": "auFy2526"
    }
  ],
  "format": {
    "currency": "AUD",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "gstStatus",
      "type": "enum",
      "options": [
        "registered",
        "unregistered"
      ],
      "default": "registered",
      "privacy": "private",
      "required": true
    },
    {
      "id": "businessType",
      "type": "enum",
      "options": [
        "general",
        "nonprofit",
        "rideshare"
      ],
      "default": "general",
      "privacy": "private",
      "required": true
    },
    {
      "id": "annualTurnoverAud",
      "type": "money",
      "min": "0",
      "max": "2000000000",
      "default": "90000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "gstInclusiveSalesAud",
      "type": "money",
      "min": "0",
      "max": "500000000",
      "default": "22000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "gstInclusivePurchasesAud",
      "type": "money",
      "min": "0",
      "max": "500000000",
      "default": "5500.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "paygMode",
      "type": "enum",
      "options": [
        "auto",
        "custom"
      ],
      "default": "auto",
      "privacy": "private",
      "required": true
    },
    {
      "id": "customPaygRatePct",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "5000",
      "default": "15.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "invoiceMode",
      "type": "enum",
      "options": [
        "inc",
        "ex"
      ],
      "default": "inc",
      "privacy": "private",
      "required": true
    },
    {
      "id": "invoiceAmountAud",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "11000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "standardBas",
      "kind": "synthetic",
      "values": {
        "gstStatus": "registered",
        "businessType": "general",
        "annualTurnoverAud": "90000.00",
        "gstInclusiveSalesAud": "22000.00",
        "gstInclusivePurchasesAud": "5500.00",
        "paygMode": "auto",
        "customPaygRatePct": "15.00",
        "invoiceMode": "inc",
        "invoiceAmountAud": "11000.00"
      }
    },
    {
      "id": "belowThreshold",
      "kind": "synthetic",
      "values": {
        "gstStatus": "unregistered",
        "businessType": "general",
        "annualTurnoverAud": "60000.00",
        "gstInclusiveSalesAud": "15000.00",
        "gstInclusivePurchasesAud": "3000.00",
        "paygMode": "auto",
        "customPaygRatePct": "15.00",
        "invoiceMode": "ex",
        "invoiceAmountAud": "10000.00"
      }
    },
    {
      "id": "rideshareBas",
      "kind": "synthetic",
      "values": {
        "gstStatus": "registered",
        "businessType": "rideshare",
        "annualTurnoverAud": "44000.00",
        "gstInclusiveSalesAud": "11000.00",
        "gstInclusivePurchasesAud": "2200.00",
        "paygMode": "auto",
        "customPaygRatePct": "12.00",
        "invoiceMode": "inc",
        "invoiceAmountAud": "110.00"
      }
    },
    {
      "id": "gstRefundQuarter",
      "kind": "synthetic",
      "values": {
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
    }
  ],
  "params": {
    "auFy2627": {
      "thresholdGeneralCents": "7500000",
      "thresholdNonprofitCents": "15000000",
      "thresholdRideshareCents": "0",
      "incomeTaxTiers": [
        {
          "upTo": "18200",
          "rateNum": "0"
        },
        {
          "upTo": "45000",
          "rateNum": "1500"
        },
        {
          "upTo": "135000",
          "rateNum": "3000"
        },
        {
          "upTo": "190000",
          "rateNum": "3700"
        },
        {
          "upTo": null,
          "rateNum": "4500"
        }
      ],
      "litoMaxCents": "70000",
      "litoMidBaseCents": "32500",
      "litoT1Cents": "3750000",
      "litoT2Cents": "4500000",
      "litoT3Cents": "6666700",
      "litoRate1Bps": "500",
      "litoRate2Bps": "150",
      "medicareLowerCents": "2801100",
      "medicareUpperCents": "3501400",
      "medicareRateBps": "200",
      "medicareShadeRateBps": "1000"
    },
    "auFy2526": {
      "thresholdGeneralCents": "7500000",
      "thresholdNonprofitCents": "15000000",
      "thresholdRideshareCents": "0",
      "incomeTaxTiers": [
        {
          "upTo": "18200",
          "rateNum": "0"
        },
        {
          "upTo": "45000",
          "rateNum": "1600"
        },
        {
          "upTo": "135000",
          "rateNum": "3000"
        },
        {
          "upTo": "190000",
          "rateNum": "3700"
        },
        {
          "upTo": null,
          "rateNum": "4500"
        }
      ],
      "litoMaxCents": "70000",
      "litoMidBaseCents": "32500",
      "litoT1Cents": "3750000",
      "litoT2Cents": "4500000",
      "litoT3Cents": "6666700",
      "litoRate1Bps": "500",
      "litoRate2Bps": "150",
      "medicareLowerCents": "2801100",
      "medicareUpperCents": "3501300",
      "medicareRateBps": "200",
      "medicareShadeRateBps": "1000"
    }
  },
  "nodes": [
    {
      "id": "isRegistered",
      "op": "logic.eq",
      "args": [
        "$in.gstStatus",
        "registered"
      ]
    },
    {
      "id": "isGeneral",
      "op": "logic.eq",
      "args": [
        "$in.businessType",
        "general"
      ]
    },
    {
      "id": "isNonprofit",
      "op": "logic.eq",
      "args": [
        "$in.businessType",
        "nonprofit"
      ]
    },
    {
      "id": "isRideshare",
      "op": "logic.eq",
      "args": [
        "$in.businessType",
        "rideshare"
      ]
    },
    {
      "id": "thresholdNonGeneral",
      "op": "logic.if",
      "args": [
        "$n.isNonprofit",
        "$p.thresholdNonprofitCents",
        "$p.thresholdRideshareCents"
      ]
    },
    {
      "id": "gstThresholdRaw",
      "op": "logic.if",
      "args": [
        "$n.isGeneral",
        "$p.thresholdGeneralCents",
        "$n.thresholdNonGeneral"
      ]
    },
    {
      "id": "gstThresholdAud",
      "op": "math.add",
      "args": [
        "$n.gstThresholdRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "turnoverMeetsThreshold",
      "op": "logic.gte",
      "args": [
        "$in.annualTurnoverAud",
        "$n.gstThresholdAud"
      ]
    },
    {
      "id": "gstRequired",
      "op": "logic.or",
      "args": [
        "$n.isRideshare",
        "$n.turnoverMeetsThreshold"
      ]
    },
    {
      "id": "thresholdHeadroomAud",
      "op": "math.sub",
      "args": [
        "$n.gstThresholdAud",
        "$in.annualTurnoverAud"
      ]
    },
    {
      "id": "rawGstCollected",
      "op": "math.mulDivRound",
      "args": [
        "$in.gstInclusiveSalesAud",
        {
          "int": "1"
        },
        {
          "int": "11"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "gstCollectedAud",
      "op": "logic.if",
      "args": [
        "$n.isRegistered",
        "$n.rawGstCollected",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "rawGstCredits",
      "op": "math.mulDivRound",
      "args": [
        "$in.gstInclusivePurchasesAud",
        {
          "int": "1"
        },
        {
          "int": "11"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "gstCreditsAud",
      "op": "logic.if",
      "args": [
        "$n.isRegistered",
        "$n.rawGstCredits",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "netGstPayableAud",
      "op": "math.sub",
      "args": [
        "$n.gstCollectedAud",
        "$n.gstCreditsAud"
      ]
    },
    {
      "id": "salesExGstAud",
      "op": "math.sub",
      "args": [
        "$in.gstInclusiveSalesAud",
        "$n.gstCollectedAud"
      ]
    },
    {
      "id": "purchasesExGstAud",
      "op": "math.sub",
      "args": [
        "$in.gstInclusivePurchasesAud",
        "$n.gstCreditsAud"
      ]
    },
    {
      "id": "quarterlyNetProfitAud",
      "op": "math.sub",
      "args": [
        "$n.salesExGstAud",
        "$n.purchasesExGstAud"
      ]
    },
    {
      "id": "rawAnnualisedProfit",
      "op": "math.mul",
      "args": [
        "$n.quarterlyNetProfitAud",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "annualisedProfitAud",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawAnnualisedProfit"
      ]
    },
    {
      "id": "rawAnnualTax",
      "op": "tier.progressive",
      "args": [
        "$n.annualisedProfitAud",
        "$p.incomeTaxTiers"
      ],
      "thresholdScale": {
        "int": "100"
      },
      "rateDenominator": 10000,
      "roundAt": "total",
      "rounding": "HALF_UP"
    },
    {
      "id": "litoInBand1",
      "op": "logic.lte",
      "args": [
        "$n.annualisedProfitAud",
        "$p.litoT1Cents"
      ]
    },
    {
      "id": "litoInBand2",
      "op": "logic.lte",
      "args": [
        "$n.annualisedProfitAud",
        "$p.litoT2Cents"
      ]
    },
    {
      "id": "litoInBand3",
      "op": "logic.lte",
      "args": [
        "$n.annualisedProfitAud",
        "$p.litoT3Cents"
      ]
    },
    {
      "id": "litoExcess1Raw",
      "op": "math.sub",
      "args": [
        "$n.annualisedProfitAud",
        "$p.litoT1Cents"
      ]
    },
    {
      "id": "litoExcess1",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.litoExcess1Raw"
      ]
    },
    {
      "id": "litoRed1",
      "op": "math.mulDivRound",
      "args": [
        "$n.litoExcess1",
        "$p.litoRate1Bps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "litoBand2Raw",
      "op": "math.sub",
      "args": [
        "$p.litoMaxCents",
        "$n.litoRed1"
      ]
    },
    {
      "id": "litoBand2Val",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.litoBand2Raw"
      ]
    },
    {
      "id": "litoExcess2Raw",
      "op": "math.sub",
      "args": [
        "$n.annualisedProfitAud",
        "$p.litoT2Cents"
      ]
    },
    {
      "id": "litoExcess2",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.litoExcess2Raw"
      ]
    },
    {
      "id": "litoRed2",
      "op": "math.mulDivRound",
      "args": [
        "$n.litoExcess2",
        "$p.litoRate2Bps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "litoBand3Raw",
      "op": "math.sub",
      "args": [
        "$p.litoMidBaseCents",
        "$n.litoRed2"
      ]
    },
    {
      "id": "litoBand3Val",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.litoBand3Raw"
      ]
    },
    {
      "id": "litoStep3",
      "op": "logic.if",
      "args": [
        "$n.litoInBand3",
        "$n.litoBand3Val",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "litoStep2",
      "op": "logic.if",
      "args": [
        "$n.litoInBand2",
        "$n.litoBand2Val",
        "$n.litoStep3"
      ]
    },
    {
      "id": "litoAud",
      "op": "logic.if",
      "args": [
        "$n.litoInBand1",
        "$p.litoMaxCents",
        "$n.litoStep2"
      ]
    },
    {
      "id": "rawIncomeTaxAfterLito",
      "op": "math.sub",
      "args": [
        "$n.rawAnnualTax",
        "$n.litoAud"
      ]
    },
    {
      "id": "annualIncomeTaxAud",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawIncomeTaxAfterLito"
      ]
    },
    {
      "id": "medicareExempt",
      "op": "logic.lte",
      "args": [
        "$n.annualisedProfitAud",
        "$p.medicareLowerCents"
      ]
    },
    {
      "id": "medicareInShade",
      "op": "logic.lte",
      "args": [
        "$n.annualisedProfitAud",
        "$p.medicareUpperCents"
      ]
    },
    {
      "id": "medicareFullVal",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualisedProfitAud",
        "$p.medicareRateBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "medicareExcessRaw",
      "op": "math.sub",
      "args": [
        "$n.annualisedProfitAud",
        "$p.medicareLowerCents"
      ]
    },
    {
      "id": "medicareExcess",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.medicareExcessRaw"
      ]
    },
    {
      "id": "medicareShadeCand",
      "op": "math.mulDivRound",
      "args": [
        "$n.medicareExcess",
        "$p.medicareShadeRateBps",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "medicareShadeVal",
      "op": "math.min",
      "args": [
        "$n.medicareFullVal",
        "$n.medicareShadeCand"
      ]
    },
    {
      "id": "medicareNonExempt",
      "op": "logic.if",
      "args": [
        "$n.medicareInShade",
        "$n.medicareShadeVal",
        "$n.medicareFullVal"
      ]
    },
    {
      "id": "annualMedicareLevyAud",
      "op": "logic.if",
      "args": [
        "$n.medicareExempt",
        {
          "int": "0"
        },
        "$n.medicareNonExempt"
      ]
    },
    {
      "id": "annualTotalTaxAud",
      "op": "math.add",
      "args": [
        "$n.annualIncomeTaxAud",
        "$n.annualMedicareLevyAud"
      ]
    },
    {
      "id": "autoPaygReserveAud",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualTotalTaxAud",
        {
          "int": "1"
        },
        {
          "int": "4"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "customPaygReserveAud",
      "op": "math.mulDivRound",
      "args": [
        "$n.salesExGstAud",
        "$in.customPaygRatePct",
        {
          "int": "10000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isPaygAuto",
      "op": "logic.eq",
      "args": [
        "$in.paygMode",
        "auto"
      ]
    },
    {
      "id": "paygReserveAud",
      "op": "logic.if",
      "args": [
        "$n.isPaygAuto",
        "$n.autoPaygReserveAud",
        "$n.customPaygReserveAud"
      ]
    },
    {
      "id": "netBasAndPaygAud",
      "op": "math.add",
      "args": [
        "$n.netGstPayableAud",
        "$n.paygReserveAud"
      ]
    },
    {
      "id": "totalSetAsideAud",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.netBasAndPaygAud"
      ]
    },
    {
      "id": "negNetBasAndPayg",
      "op": "math.sub",
      "args": [
        {
          "int": "0"
        },
        "$n.netBasAndPaygAud"
      ]
    },
    {
      "id": "netRefundAud",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.negNetBasAndPayg"
      ]
    },
    {
      "id": "isNetRefund",
      "op": "logic.lt",
      "args": [
        "$n.netBasAndPaygAud",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "quarterlyNetKeepAud",
      "op": "math.sub",
      "args": [
        "$n.quarterlyNetProfitAud",
        "$n.paygReserveAud"
      ]
    },
    {
      "id": "isInvoiceEx",
      "op": "logic.eq",
      "args": [
        "$in.invoiceMode",
        "ex"
      ]
    },
    {
      "id": "invGstFromEx",
      "op": "math.mulDivRound",
      "args": [
        "$in.invoiceAmountAud",
        {
          "int": "10"
        },
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "invGstFromInc",
      "op": "math.mulDivRound",
      "args": [
        "$in.invoiceAmountAud",
        {
          "int": "1"
        },
        {
          "int": "11"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "invoiceGstAud",
      "op": "logic.if",
      "args": [
        "$n.isInvoiceEx",
        "$n.invGstFromEx",
        "$n.invGstFromInc"
      ]
    },
    {
      "id": "invIncFromEx",
      "op": "math.add",
      "args": [
        "$in.invoiceAmountAud",
        "$n.invGstFromEx"
      ]
    },
    {
      "id": "invoiceIncGstAud",
      "op": "logic.if",
      "args": [
        "$n.isInvoiceEx",
        "$n.invIncFromEx",
        "$in.invoiceAmountAud"
      ]
    },
    {
      "id": "invExFromInc",
      "op": "math.sub",
      "args": [
        "$in.invoiceAmountAud",
        "$n.invGstFromInc"
      ]
    },
    {
      "id": "invoiceExGstAud",
      "op": "logic.if",
      "args": [
        "$n.isInvoiceEx",
        "$in.invoiceAmountAud",
        "$n.invExFromInc"
      ]
    }
  ],
  "outputs": [
    {
      "id": "totalSetAsideAud",
      "ref": "$n.totalSetAsideAud",
      "type": "money",
      "primary": true
    },
    {
      "id": "gstThresholdAud",
      "ref": "$n.gstThresholdAud",
      "type": "money",
      "primary": false
    },
    {
      "id": "gstRequired",
      "ref": "$n.gstRequired",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "thresholdHeadroomAud",
      "ref": "$n.thresholdHeadroomAud",
      "type": "money",
      "primary": false
    },
    {
      "id": "gstCollectedAud",
      "ref": "$n.gstCollectedAud",
      "type": "money",
      "primary": false
    },
    {
      "id": "gstCreditsAud",
      "ref": "$n.gstCreditsAud",
      "type": "money",
      "primary": false
    },
    {
      "id": "netGstPayableAud",
      "ref": "$n.netGstPayableAud",
      "type": "money",
      "primary": false
    },
    {
      "id": "salesExGstAud",
      "ref": "$n.salesExGstAud",
      "type": "money",
      "primary": false
    },
    {
      "id": "purchasesExGstAud",
      "ref": "$n.purchasesExGstAud",
      "type": "money",
      "primary": false
    },
    {
      "id": "quarterlyNetProfitAud",
      "ref": "$n.quarterlyNetProfitAud",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualisedProfitAud",
      "ref": "$n.annualisedProfitAud",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualIncomeTaxAud",
      "ref": "$n.annualIncomeTaxAud",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualMedicareLevyAud",
      "ref": "$n.annualMedicareLevyAud",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualTotalTaxAud",
      "ref": "$n.annualTotalTaxAud",
      "type": "money",
      "primary": false
    },
    {
      "id": "paygReserveAud",
      "ref": "$n.paygReserveAud",
      "type": "money",
      "primary": false
    },
    {
      "id": "netBasAndPaygAud",
      "ref": "$n.netBasAndPaygAud",
      "type": "money",
      "primary": false
    },
    {
      "id": "netRefundAud",
      "ref": "$n.netRefundAud",
      "type": "money",
      "primary": false
    },
    {
      "id": "isNetRefund",
      "ref": "$n.isNetRefund",
      "type": "boolean",
      "primary": false
    },
    {
      "id": "quarterlyNetKeepAud",
      "ref": "$n.quarterlyNetKeepAud",
      "type": "money",
      "primary": false
    },
    {
      "id": "invoiceGstAud",
      "ref": "$n.invoiceGstAud",
      "type": "money",
      "primary": false
    },
    {
      "id": "invoiceExGstAud",
      "ref": "$n.invoiceExGstAud",
      "type": "money",
      "primary": false
    },
    {
      "id": "invoiceIncGstAud",
      "ref": "$n.invoiceIncGstAud",
      "type": "money",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
