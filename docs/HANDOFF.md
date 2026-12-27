# fr-colissimo-size 接手紀錄

> **發布狀態**：**待 GH 發布員統一建倉發布**（本機已完成 `v001 · Beta` 實作、自動化驗收、`catalog.mjs --add` 登記與乾淨的本機 `git commit`，嚴守產線解耦原則未執行 `gh repo create` 或 `git push`）。

## 目標與使用情境
- **產品定位**：法國本土（France métropolitaine）包裹尺寸與重量比價工具，離線即時比較 **La Poste Lettre suivie**、**Colissimo（Point de Retrait / Domicile）**、**Mondial Relay（Locker / Point Relais® / Domicile）** 並選出最便宜的合法方案。
- **地區分類**：**(A) 硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 代碼 `FR`（公開清單必帶 `data-region="FR"`）。
- **介面語系**：依 `webapp-kit/languages.md` (A) 類豁免條款，產品內文 UI 僅提供目標國母語（`fr`）＋英文（`en`），其餘語系安全回退至 `en`。`tools/directory-names.json` 已填妥全 18 語系簡短名稱並註明適用法國地區。
- **免責聲明**：主畫面底部與「？」說明頁均明確標示「2026 年法國本土個人參考費率，僅供本機離線試算參考，非正式法律／稅務／承運報價意見」。

## 施工前查核與適用條件
- **查核日期**：2026-12-26（依 `webapp-kit` `AGENTS.md`、`design.md`、`languages.md`、`publishing.md`、`TASTE.md`）。
- **裝置策略**：一般全裝置工具（行動裝置優先，單手大拇指熱區、`≥ 44×44px` 觸控區、`inputmode="decimal"`；桌面版寬度 `44rem` 置中卡片對齊）。
- **R053 分享歸類**：屬「帶參數／結果型試算工具」，分享鈕置於結果主卡右側（`#share`），輸出可讀摘要＋網址片段 `#w=&u=&l=&wi=&h=&m=`。
- **Beta 標記**：`version.js` 維持 `'v001'`，頁首署名顯示 `v001 · Beta by TaiOne`；待日後通過 5 角色黑盒假人驗貨（Persona QA）並補足需要之細磨後再轉正移除 `Beta`。

## 檔案分工、資料保存、版本與快取機制
- `tariffs.js`：純函式費率與尺寸規則引擎（自動將 `L × W × H` 降冪排序，同時處理旋轉擺放與最薄邊 `≤ 3 cm` 檢查、Locker `64×41×38 cm` 物理限制）。
- `app.js`：UI 綁定、`localStorage` 安全讀寫（`schemaVersion: 1`）、網址片段還原、全域錯誤逃生（`#errorBanner`）、Top Layer `#toast` (`popover="manual"`)。
- `locales.js`：`fr` 與 `en` 字典及安全回退。
- `sw.js` / `offline.mjs`：`./tariffs.js` 已納入 `sw.js` 預快取清單，且 `offline.mjs` 自動內聯進 `offline.html`。

## 預覽編號與本機清單狀態
- 本輪版本：`v001 · Beta`（透過 `node tools/prepare-preview.mjs` 產生 `offline.html`）。
- 共用本機測試清單：已執行 `node ..\webapp-kit\tools\catalog.mjs --add fr-colissimo-size "Colissimo & Mondial Relay"` 登記。

## GitHub 儲存庫、分支、Pages 來源、正式網址（待 GH 發布員處理）
- **狀態**：**待 GH 發布員統一建倉發布**
- **目標遠端**：`peterkuo/fr-colissimo-size`（GitHub 公開 repo，`main` 分支根目錄發布 GitHub Pages）
- **預期正式網址**：`https://peterkuo.github.io/fr-colissimo-size/`
- **公開清單標記**：`data-region="FR"`、低調 `Beta` 標籤、`tools/directory-names.json` 18 語系名稱已備妥。
- **GoatCounter**：`site.js` 已預設正式站 `/fr-colissimo-size/` 計數（本機預覽與離線單檔不計數）。

## 本機預覽、測試、建置及發布指令
```powershell
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
node ..\webapp-kit\tools\stability-lint.mjs fr-colissimo-size
node ..\webapp-kit\tools\stability-smoke.mjs fr-colissimo-size
```

## 已測項目與結果、實機待測項目
- 已測：`tools/verify.mjs`（含 2026 法國費率/尺寸規則單元測試、離線單檔、SW 快取隔離、18 語系清單名稱）、`stability-lint.mjs`、`stability-smoke.mjs`（桌面 `1280×800` + 手機 `390×844` + `mobile-landscape` + 損毀 `localStorage` + 離線操作 + 連點防呆）。
- 待實機確認：GH 發布員上線後的 iPhone Safari 加入主畫面、Android Chrome 安裝與線上 GoatCounter 入帳核對。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T10:21:21.434Z
- **GitHub 儲存庫**：https://github.com/peterkuo/fr-colissimo-size（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/fr-colissimo-size/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs fr-colissimo-size --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
