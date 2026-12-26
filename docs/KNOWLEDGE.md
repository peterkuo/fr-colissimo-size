# fr-colissimo-size 專案知識庫

> 最後壓縮日期：2026-12-26
> 本檔為 `fr-colissimo-size` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 讓在法國寄件的人（包含二手賣家、留學生與一般寄件者）不用翻查三家官網 PDF，只要輸入重量與長寬高，離線 1 秒比出 **La Poste Lettre suivie**、**Colissimo** 與 **Mondial Relay** 哪個最便宜且合規。

### 🏛️ 不可動憲法原則
- **地區限定 (A) 類**：本專案綁定法國本土（`FR` / `data-region="FR"`）郵政與超商物流費率與尺寸規則；UI 依豁免條款於 Beta 期維持 `fr`＋`en`，其餘語系回退 `en`。
- **尺寸旋轉無關判斷**：使用者不需要自己猜哪邊算「長」或「高」，引擎自動把三邊降冪排序後分別比對最長邊、次長邊、最小厚度與三邊總和。
- **明確免責底線**：結果頁與「？」說明頁一律明示「僅供 2026 年法國本土離線參考試算，非正式法律或官方報價意見」。
- **零上傳與離線單檔完整可用**：所有試算純前端執行，`offline.html` 內嵌完整費率與 UI 邏輯。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- `2026-12-26`：「Compares La Poste Lettre suivie, Colissimo, and Mondial Relay dimensions/weight tiers to pick the cheapest shipping option offline.」
- `2026-12-26`：「依 webapp-kit/languages.md『(A) 類硬地區限定 App 免硬翻 18 語系 UI 豁免條款』，產品內文 UI 只做目標國母語（fr）＋英文（en），其餘語系安全回退至 en 或 fr。」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-26`｜**Mondial Relay Locker vs Point Relais® 尺寸差異**｜兩者個人費率表相同（0.5kg 4,15 € 起），但 Locker 受限於自動櫃物理格位（約 `64 × 41 × 38 cm`），而 Point Relais® 實體店面可收到最長邊 `120 cm`（且三邊和 `≤ 150 cm`）。拆成兩列各自判定，可避免長型物件誤以為能放進 Locker。
- `2026-12-26`｜**費率表為靜態離線常數（2026 法國本土個人公開費率）**｜不涵蓋 Vinted/Leboncoin 平台協議價、保價選項或 Outre-mer 跨海費率；每年年初 La Poste 與 Mondial Relay 調價時須手動更新 `tariffs.js` 並升版。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-26`｜`tariffs.js` 獨立模組＋自動內聯進 `offline.html`｜將純運算與費率資料與 DOM 邏輯分離，方便 `tools/verify.mjs` 執行單元測試，且符合 `offline.mjs` 自動內聯規則與 `sw.js` 預快取清單。

### 踩坑與解法（防重踩）
- `2026-12-26`｜`tools/directory-names.json` 禁用 `/` 斜線｜`tools/directory-names.mjs` 正則明確禁止 `/`（如 `Colissimo / Relay` 會報 `invalid text`），公開清單名稱改用 `·` 或 `&` 分隔。

### 🚫 故意不做／已否決方案（Anti-Patterns）
- `2026-12-26`｜不連線抓取即時運費或要求選擇寄件郵遞區號｜法國本土國內個人件採全國均一重量級距，不需郵遞區號；維持 100% 離線零網路依賴。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
