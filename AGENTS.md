# pocket-kalimba 專案規則

此為獨立的 GitHub Pages 純靜態 Web App。開工先讀相鄰的 `../webapp-kit/AGENTS.md` 及其共用章節（`design.md`、`languages.md`、`legal.md`、`publishing.md`、`docs/TASTE.md`）。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案以繁體中文溝通，公開 README、HTML 預設語系與 GitHub About 使用英文。

## 本專案特有需求與定位

- **產品名稱**：Pocket Kalimba / 口袋拇指琴（`pocket-kalimba`），`v001 · Beta`（`version.js` 維持 `const RELEASE = 'v001';`，頁首顯示 `v001 · Beta` 與純文字 `by TaiOne`）。
- **核心規格**：胡桃木與彈簧鋼片質感的 17 鍵 C 大調口袋拇指琴（標準交錯排列 `D6..C4..E6`，A4=440Hz）。純 Web Audio Karplus-Strong 波導＋歐拉-伯努利懸臂樑泛音＋胡桃木箱體共鳴合成（零音檔、零 CDN）。
- **互動特性**：多點觸控（Pointer Events）、滑音 Glissando、阻尼微震動回彈、一鍵切換標記（`123·C` / `123` / `CDE`）、3 首公有領域示範旋律（小星星、歡樂頌、小蜜蜂）亮燈引導跟彈與自動示範播放。
- **裝置策略**：一般全裝置工具（行動裝置單／雙手拇指觸控優先，桌面滑鼠與鍵盤 `Z–M / A–J / Q–E` 亦可順暢演奏）。
- **分享配置（R053）**：純個人即時演奏工具，分享按鈕收進「？」說明頁頂端，維持主頁 80/20 極簡。
- **離線與白名單**：`tools/verify.mjs` 與 `tools/history.mjs` 僅放行 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/?...`）兩個精確外部連結前綴，其餘外部 `href`/`src`/統計/驗證標籤一律禁止進入 `offline.html`。
- **無聲音訊底線（R020）**：絕不使用無聲音訊防休眠；僅在首次互動時建立/喚醒 `AudioContext`，頁面切到背景時自動停止示範並 `suspend()`。

## 常用指令

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
node ../webapp-kit/tools/stability-lint.mjs pocket-kalimba
node ../webapp-kit/tools/stability-smoke.mjs pocket-kalimba
```

- 發布與公開目錄同步：`node ../webapp-kit/tools/publish-app.mjs pocket-kalimba --publish --queue`（避免併發搶 `webApps` 鎖）。
