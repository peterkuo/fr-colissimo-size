# fr-colissimo-size 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes fr-colissimo-size`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。討論定案、出現隱性技術取捨、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點並定期壓縮；使用者說「`收尾`」時依共用庫標準收尾 SOP 一次完成交接、知識更新、未提交盤點、釋鎖與共通規範建議。新偏好依共用流程維護，不在多個專案重複改寫。
- App 交付內容修改後先核對 origin/main，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs` 及穩定性檢查，確認離線檔與來源同步。用 `node tools/preview.mjs` 預覽。

## 本專案特有需求與已核准例外

- **地區色彩分類**：**(A) 硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）：`FR`（法國本土 France métropolitaine），對應公開清單屬性 `data-region="FR"`。
- **語系豁免條款（Beta / Class A）**：依 `webapp-kit/languages.md`「(A) 類硬地區限定 App 免硬翻 18 語系 UI 豁免條款」，產品內文 UI **只做目標國母語（`fr`）＋英文（`en`）**，其餘語系安全回退至 `en`。公開清單用 `tools/directory-names.json` 仍完整維護 18 語系簡短名稱並註明適用地區（FR）。
- **版本狀態**：目前為 **`v001 · Beta`**（`version.js` 維持 `'v001'`，頁首署名行顯示 `v001 · Beta by TaiOne`）。
- **免責聲明**：本工具所有試算與比較結果（La Poste Lettre suivie、Colissimo、Mondial Relay 2026 法國本土個人參考費率）僅供本機離線試算參考，非正式法律、稅務或官方承運報價意見。
