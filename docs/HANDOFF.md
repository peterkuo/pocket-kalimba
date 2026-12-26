# pocket-kalimba 專案交接

> 最後更新：2026-12-26｜版本：`v002 · Beta`（`version.js`：`v002`）

## 目標與使用情境
- 打造一件安靜、溫潤、開頁 1 秒即彈的 17 鍵 C 大調黑胡桃木與彈簧鋼片口袋拇指琴（純靜態、零音檔、零 CDN、100% 離線可用）。
- 支援多點觸控與滑音（Glissando）、阻尼微震動回彈、簡譜／音名／雙標記切換、4 首公有領域示範旋律亮燈跟彈（含同音連彈閃爍、一鍵重頭與高音域卡農）與自動示範（手彈自動接管不搶拍）。
- 一般全裝置工具：手機直握／雙手拇指觸控優先，桌機滑鼠與鍵盤（`Z–M`、`A–J`、`Q–E`）完整可用。

## 使用者已確認的偏好、專案例外及原因
- 本次為使用者一次性完整授權（T3 #20）：設計規格拍板、實作、自動化驗收、`offline.html`、獨立 Git 建倉與推送、啟用 GitHub Pages（`v001 · Beta`）、透過投遞箱排入公開目錄 `webApps`。
- R053 分享歸類：純個人即時演奏工具 → 分享按鈕置於「？」說明頁頂端，維持主頁 80/20 極簡。
- 離線外部白名單：`tools/verify.mjs` 與 `tools/history.mjs` 僅放行精確前綴 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/?...`）。
- R020：不使用無聲音訊防休眠；首次互動才啟動 `AudioContext`，背景自動 `suspend()`。

## 檔案分工、資料保存、版本與快取機制
- `index.html`：語意化主畫面、OG Meta、Beta 版號＋純文字 `by TaiOne`、「？」偏好／分享／更新／下載／歷史版本／說明頁。
- `style.css`：純 CSS（零 `@import`、`url()`），黑胡桃木多層木紋、楓木鑲邊音孔、拉絲鋼片 V 形比例、琥珀金引導光暈、阻尼震動動畫、`prefers-reduced-motion` 與響應式（桌面 / 手機直向 / 手機橫向 / RTL）。
- `synth.js`：`KALIMBA_KEYS`（17 鍵標準交錯排列）、`KALIMBA_SONGS`（4 首公有領域旋律，含涵蓋 `B4–E6` 高音域的《卡農》）、`KalimbaSynth`（Karplus-Strong + 歐拉-伯努利泛音 + 雙峰木箱 EQ + 合成空間殘響 IR + 緩衝快取＋冷啟動非同步逐鍵預暖機）。
- `app.js`：多點觸控與滑音、鍵盤映射、跟彈引導、自動示範、18 語系切換、`localStorage`（`pocket-kalimba.language`、`pocket-kalimba.prefs` 含 `schemaVersion: 1`，均 `try/catch` 安全包裝且支援 `history.mjs` 隔離轉換）、全域錯誤逃生提示。
- `locales.js`：18 語系完整翻譯。
- `site.js` / `download.js` / `versions.js` / `sw.js` / `version.js`：沿用 `webapp-kit` 範本；`sw.js` 預快取已含 `./synth.js`。

## 單檔離線版產生與驗收、授權和素材來源
- `node tools/prepare-preview.mjs` 自動產生 `offline.html`（內聯 `style.css`、`version.js`、`locales.js`、`synth.js`、`app.js` 與完整 MIT `LICENSE`）。
- 所有程式碼、合成音色、SVG 圖示與純程式繪製反鋸齒 PNG 圖示（`tools/icons.mjs`）皆為原創，無外部音檔／字型／CDN／第三方套件。
- 4 首旋律（Twinkle Twinkle Little Star、Ode to Joy、Lightly Row、Canon in C）均屬公有領域。

## 本次更新的通用偏好與範本同步狀態
- 查核日期：2026-12-25。對齊 `webapp-kit` 的 `AGENTS.md`、`design.md`、`languages.md`、`legal.md`、`publishing.md`、`docs/TASTE.md`。
- 本專案為全新獨立建立，已複製並同步 `docs/WEBAPP-RULES.md` 規則快照。

## 共用 webApps.html 與 GitHub 公開 webApps 目錄各自的登記及驗收狀態
- Local 測試清單：`待發布後更新紀錄`
- GitHub 公開目錄（`webApps`）：`將透過 directory-queue.mjs 排入佇列`（詳見最終回報）

## 本機預覽、測試、建置及發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
node ../webapp-kit/tools/stability-lint.mjs pocket-kalimba
node ../webapp-kit/tools/stability-smoke.mjs pocket-kalimba
node ../webapp-kit/tools/publish-app.mjs pocket-kalimba --publish --queue
```

## GitHub 儲存庫、分支、Pages 來源、正式網址
- 儲存庫：`https://github.com/peterkuo/pocket-kalimba`（public，分支 `main` 根目錄部署）
- 正式網址：`https://peterkuo.github.io/pocket-kalimba/`

## 如何查核線上版本與本機待發布內容
- `git rev-parse HEAD` vs `git ls-remote origin refs/heads/main`
- 開啟 `https://peterkuo.github.io/pocket-kalimba/version.js` 核對 `const RELEASE = 'v001';`

## 統計、搜尋驗證及索引狀態
- GoatCounter：`https://taione.goatcounter.com/count`，僅在正式站 `/pocket-kalimba/` 頂層可見時送出一次（固定路徑、標題與隨機值，排除參數與操作）。
- Google Search Console：尚未設定（待後續視需要逐案確認）。

## 已測項目與結果、實機待測項目
- **v002 修繕摘要（依 `docs/REVIEW.md` 完成 Top 3 與關鍵 Bug 修繕）**：
  1. 引導練琴閉環：同音連彈（如 `C4→C4`）新增 `.tine.guide-pulse::after` 200ms 閃爍重觸發不干擾震動動畫；選曲後於 `#demoToggle` 旁顯示 `#songReset`（`↺` 從頭開始，18 語系完整翻譯）；示範播放中手動撥鍵自動 `stopDemo()` 接管跟彈，不再搶拍。
  2. 手機直向手感與控制條：放寬 `<600px` 琴身左右邊距與 `.kalimba-keybed` 間距（每鍵寬度提升 ~2.5px），提高 `.tine-note` 字級與對比度、桌機 `.tine-keyhint` 提亮；新增 `.step-readout:empty { display: none; }` 消除自由彈奏右側空白；`#toast` 改為 `popover="manual"` Top Layer 顯示（R098）。
  3. 極簡、音訊與曲庫：移除「？」偏好內重複的 `#labelSelect`（保留主頁 `#labelToggle`）；`KalimbaSynth.ensureContext()` 後以非同步逐鍵分批預編譯 17 鍵緩衝避免首次滑音微頓；新增涵蓋 `B4–E6` 高音域的公有領域《卡農（高音版）》（49 步）。
- `node --test tools/verify.mjs`：19/19 通過（含 17 鍵排列與 4 首旋律含高音域檢查、18 語系完整性、離線單檔與白名單、SW 雙軌快取隔離、GoatCounter 隱私隔離、歷史隔離、孤兒控件檢查）。
- `node ../webapp-kit/tools/stability-lint.mjs pocket-kalimba`：PASS（0 error, 0 warn）。
- `node ../webapp-kit/tools/stability-smoke.mjs pocket-kalimba`：PASS（5/5 gates）。
- 實機待測（Beta 轉正前補驗）：iPhone Safari 靜音鍵與觸控滑奏手感、iPad 橫向比例、Android Chrome 觸覺震動、獨立安裝版手動更新與斷網重開。

## 已知限制與下一步
- 目前為 `v002 · Beta`，轉正前建議執行 5 角色黑盒假人驗貨（Persona QA）並依實機聽感微調低音/高音泛音比例與共鳴箱共振頻率。
- 後續可選增強（待使用者評估）：節拍速度微調、錄音重播（純本機 Web Audio 事件序列）與其他常用調式（G 大調 / 五聲音階）。
