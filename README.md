# AU ABN GST & BAS Prep

An offline-first utility for Australian (`AU`) ABN sole traders to track the **$75,000 GST registration threshold**, extract **1/11 GST** from invoices and quotes, and estimate **quarterly BAS Net GST (1A − 1B) & PAYG tax reserve**.

- **Official site (pending GH publisher release)**: `https://peterkuo.github.io/au-abn-bas/`
- **Web Apps Directory**: [TaiOne Web Apps](https://peterkuo.github.io/webApps/)
- **Region scope**: Australia (`AU`) only · **Status**: `v001 · Beta`

## Features

- **Total Quarterly Set-Aside**: Combines Net BAS GST (`1A − 1B`) and estimated PAYG instalment / tax reserve into one clear quarterly figure (or shows net ATO refund when `1B` credits exceed `1A` + PAYG).
- **$75,000 GST Threshold Radar**: Annualises ex-GST business turnover (`sales ex-GST × 4`) against the ATO $75,000 registration threshold (`Safe`, `Approaching $75k`, `GST threshold $75k+`).
- **Quick 1/11 GST Extractor**: Instant toggle between **Inc. GST → extract 1/11** and **Ex. GST → add 10%** for single invoices or quotes.
- **PAYG Reserve Modes**: Choose **Auto (FY2025–26)** (Stage 3 resident income tax brackets + LITO + 2% Medicare levy on annualised net profit) or a custom **ATO PAYG instalment rate (%)** on ex-GST sales (`T1`).
- **Zero-Upload Privacy**: Runs 100% locally in the browser with `localStorage` persistence and zero external runtime CDNs.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/au-abn-bas/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S` or **? → Download offline HTML** to save a standalone single-file `au-abn-bas.html`.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root.

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
