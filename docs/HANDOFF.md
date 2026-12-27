# au-abn-bas 接手紀錄

## 專案定位與地區標記
- **產品名稱**：AU ABN GST & BAS Prep（中文：澳洲 ABN 自僱 GST 與 BAS）
- **Slug / 預定 Repo**：`au-abn-bas` / `peterkuo/au-abn-bas`
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`AU`**（Australia，公開清單 `webApps` 投遞標記為 `data-region="AU"`）。
- **語系政策**：依規格與 `webapp-kit/languages.md`，目前 Beta 版產品內文 UI 支援 `[en]`（其餘語系自動回退至 `en`）；`tools/directory-names.json` 已填齊全部 18 語系簡短名稱並註明適用澳洲地區。
- **目前版本**：**`v001 · Beta`**（`version.js` 為 `v001`，頁首純文字低調顯示 `v001 · Beta by TaiOne`）。
- **雙導流按鈕**：`#moreApps` 固定指向 `https://peterkuo.github.io/webApps/` 置於「？」彈窗底部（`#feedback` 旁）；`#share` 依 R053 純個人試算工具分流原則置於「？」彈窗頂端，主頁不放外導流按鈕。

## 施工前查核與適用條件
- 查核日期：2026-12-27；已讀 `webapp-kit/AGENTS.md`、`languages.md`、`publishing.md`、`docs/TASTE.md` 與 `jp-income-wall` 範本。
- 主要裝置：全裝置通用（桌機 1280×800、手機直向 390×844、手機橫向 844×390），按鈕達 ≥ 44×44px 單手觸控基準，數字全面採 `tabular-nums` 不抖動。

## 預覽編號與離線單檔
- `node tools/icons.mjs` 產生 `icons/app-180.png`、`app-192.png`、`app-512.png`。
- `node tools/prepare-preview.mjs` 確認 `v001` 並建置零 CDN 單檔 `offline.html`（保留 `#moreApps` 與 `#feedback` 精確白名單、完整 MIT License）。

## 本機預覽、測試與驗收指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs au-abn-bas --strict
node C:\projects\webApp\webapp-kit\tools\concurrency-gate.mjs acquire-slot "au-abn-bas-dev" "stability-smoke" --max 3 --ttl 300
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs au-abn-bas
node C:\projects\webApp\webapp-kit\tools\concurrency-gate.mjs release-slot <slotToken>
```

## GitHub 儲存庫、Pages 與發布狀態（GH 單線解耦）
- **目前狀態**：**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**。
- **本機 Git**：獨立儲存庫 `main` 分支，工作區乾淨已提交 `v001 · Beta`。
- **預計目標**：Public repo `peterkuo/au-abn-bas`，Pages 來源 `main` `/` 根目錄，預計正式網址 `https://peterkuo.github.io/au-abn-bas/`，公開清單標記 `data-region="AU"` 與 `Beta`。
- **Local 測試清單**：已透過 `catalog.mjs --add au-abn-bas "AU ABN GST & BAS Prep"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 180/192/512 PNG 圖示）
- `node tools/prepare-preview.mjs`：PASS（`v001`，同步產出 `offline.html`）
- `node --test tools/verify.mjs`：PASS（全數通過：1/11 GST 拆算、$75k 門檻、BAS 1A−1B 應繳／退稅、FY2025–26 Stage 3 + Medicare 預估、`en` 語系回退、18 語 `directory-names.json`、雙導流白名單、`offline.html`、SW 一致性與無孤兒控件）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs au-abn-bas --strict`：PASS（0 error, 0 warn）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs au-abn-bas`：PASS（5/5 gates：clean-load、corrupt-storage、viewports-overflow、offline-mode、rapid-clicks）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均清楚標示「僅供本機試算參考，非正式法律／稅務／財務意見」（Local estimate only; not official tax, BAS, or financial advice）。
- 2025–2026 ATO 官方常數依據：
  - GST 稅率 10%（含稅價 1/11 拆算為 1A 銷項稅額／1B 進項扣抵）。
  - 自僱業者年度 GST 營業額註冊門檻 **$75,000 AUD**（不含 GST 營業額；非營利 $150,000；計程車／共乘強制 $0 起）。
  - 季報 BAS 到期日：Q1 (Jul–Sep) 28 Oct、Q2 (Oct–Dec) 28 Feb、Q3 (Jan–Mar) 28 Apr、Q4 (Apr–Jun) 28 Jul。
  - FY2025–26 Stage 3 澳洲稅務居民個人所得稅率（$18,200 免稅、16%/30%/37%/45% 級距）＋ LITO 低收入抵減 ＋ 2% Medicare Levy（含 $27,222–$34,027 緩升區間）。

## 已知限制與下一步
- 本試算採標準澳洲居民單身門檻與全額應稅銷售假設，未細分 GST-free 出口、僅部分可抵扣之混合用途支出或 HECS/HELP 學貸償還；正式申報前應以 ATO Online Services 或註冊 BAS/Tax Agent 為準。
- 下一步：由「GH 發布員」單線建倉、推送、啟用 Pages、驗收正式站並投遞 `directory-queue`（帶 `data-region="AU"` 與 `Beta`）；日後轉正式版前再補齊 18 語系 UI 與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T19:31:55.915Z
- **GitHub 儲存庫**：https://github.com/peterkuo/au-abn-bas（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/au-abn-bas/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs au-abn-bas --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
