# ADR-0014：C+ Liquid Glass 介面與 App Store 液態水滴切換物理

- **狀態**：已採用
- **日期**：2026-12-14
- **版本**：v0.11.0.0

---

## 背景與問題

1. **原有深色／淺色介面的不通透感**：原版介面採用高不透明度實色卡片（`#1C1C1E` / `#FFFFFF`）搭配高霧度頂列，導致捲動與操作過程中缺乏 WWDC25《Meet Liquid Glass》強調的光學景深與通透層次。
2. **SVG 位移濾鏡座標錯位**：原型實驗階段曾嘗試以 `<feDisplacementMap>`（`backdrop-filter: url(#lg-refract-*)`）模擬曲面邊緣折射，但 Chromium 在套有 `transform` 與縮放舞台內的元素上會出現採樣偏移與黑線裁切；同時三通道 `feColorMatrix` 拆色在預乘 Alpha 流程中會讓 G/B 歸零導致色偏。
3. **四項使用者確認原則**：
   - 單筆明細列於「已同步」時隱藏同步標籤，僅在 `pending`（待同步）與 `failed`（失敗）時顯示，整體同步狀態統一由頂部 `#sync-now-btn` 呈現。
   - 不使用滑鼠游標追蹤光影（行動觸控無游標且桌面預覽縮放易生光斑錯位）。
   - 記帳編輯器維持鎖定 4×2 分類格高度，切換「支出 ↔ 收入」時頂部導覽與鍵盤不可上下位移。
   - 沿用極簡 SF Symbols 白色線條 SVG 分類圖示，搭配 145° 半立體漸層底框與柔和色光暈。

---

## 決策

### 1. C+ 混搭版面配置（A 版頂端摘要 × C 版浮島與高透背景）
- **背景與狀態列保護**：於 `#app` 底層加入柔和流動絲綢曲線與極光光暈（`.living-canvas`），深色採用暗夜低飽和藍寶石底（V01），淺色採用柔薰衣草底搭配深靛藍陰影與邊框（V02）；於 `#app-stage` 頂端加入 `58px` 漸層安全幕簾（`.status-safe-curtain`）保護動態島與時間數值可讀性，同時讓滾動內容自然穿過懸浮透明頂部膠囊群。
- **頂端摘要與日分組浮島**：`#ledger-summary-strip` 改為無邊框大字「本月支出」Hero 搭配並排雙欄透明玻璃「本月收入／本月結餘」膠囊（沿用隱私小眼睛且維持無位移）；`.inset-card` 改為低霧高透日分組浮島卡片，滑動刪除時才遮罩背景紅底。

### 2. 分離式雙膠囊與 100% 像素對齊 App Store 水滴切換
- 維持左側「明細｜分析」長膠囊與右側獨立半透明結晶 `+` 按鈕分離。
- `#glass-tabs` 採用非 Backdrop Root 四層疊構：底層 `#glass-tabs-track`（輕薄 `blur(2.5px)` 燻煙透明軌道）→ `#glass-tab-rest`（靜止底襯）→ App Store 直排圖示＋標籤（`.tab-inner`）→ 頂層 `#glass-tab-lens`（`z-index: 6`、`blur(0px)` 零模糊全透明中心、上下 `~5px` 微凸半月板邊緣高光）。
- 由純函式 `stepDropletSpring()` 驅動阻尼彈簧物理（非減弱動畫下提供平滑跨欄滑動、黏滯追手拖曳與中心微幅放大，開啟「減少動態效果」時立即切換）。

### 3. 靜默已同步標籤與 SVG 半立體徽章
- 新增匯出純函式 `getTransactionSyncBadge(syncStatus)`，於 `synced` 時回傳 `null` 保持明細列簡潔。
- `.sf-badge` 保留 `CATEGORY_VISUALS` SVG 圖示並以 `--badge-color` 加上 145° 立體高光漸層與柔和光暈；編輯器維持鎖死 4×2 分類格與 5×4 計算機高度。

---

## 影響與結果

- 桌面預覽與 iPhone 15 Pro 真機安全區下呈現像素對齊、無錯位無黑線的通透玻璃層次；所有 37 項單元與靜態檢查維持通過。
- 拋棄式實驗原型 `prototype-liquid-glass.html` 已於正式整合後移除，正式版無任何 SVG `<feDisplacementMap>` 或 CDN 依賴。

---

## v0.11.0.1 修訂補充（純黑 OLED 底色、分段滑塊對齊與滑動切頁）

1. **純黑 OLED 底色**：移除 `.living-canvas` 絲綢曲線與彩色極光漸層，深色主題 `--bg-grouped` 改為純黑 `#000000` 搭配中性燻煙玻璃表面，淺色主題回復中性系統灰 `#F2F2F7`。
2. **分段滑塊寬度公式修正**：`.segmented-thumb` 改為 `width: calc((100% - 4px) / var(--seg-count, 2))`，使 2 欄（`支出｜收入`）、3 欄（設定分頁）與 5 欄（`帳本｜支出｜收入｜支付｜店家`）滑塊在所有索引位置與按鍵格線精準對齊。
3. **全方位拖曳與滑動切換**：新增 `computeSegmentedDragTarget()` 與統一手勢控制器 `bindSegmentedDrag()`、`bindEditorTypeSwipe()`，支援在分段膠囊上拖曳滑塊、在記帳編輯器分類網格左右滑動切換「支出／收入」，以及在設定目錄清單左右滑動切換子分頁（邊界自動銜接外層設定頁切換）。

---

## v0.11.0.2 修訂補充（黑曜石絲綢銀灰背景與移除重複月份副標）

1. **黑曜石絲綢銀灰（Obsidian Titanium-Silver Silk）**：依使用者選擇將深色畫布定案為純單色黑曜石 `#070709`（淺色主題則配對中性微光 `--ambient-top` / `--ambient-bottom`、`--wave-opacity: 0.16` 與 `--grain-opacity: 0.018`），保留 `.living-canvas` 三道流動絲綢曲線（`waveDrift` 動畫）並轉為鈦銀／冷灰漸層（`#sf-silver-a`、`#sf-silver-b`），搭配 `.obsidian-silk-grain` 微細顆粒消弭暗部漸層色帶，同時襯托 Liquid Glass 高光描邊與彩色分類圖示對比。
2. **簡化頂部帳本標題列**：移除 `#ledger-switcher-btn` 內 `總帳本` 旁的冗餘月份標籤 `#header-month-sub`（上方已有月份膠囊 `#month-pill`），使大標題切換鈕維持精簡俐落。

---

## v0.11.0.4 修訂補充（記帳編輯器、設定抽屜與彈窗 Liquid Glass 統一化）

1. **抽屜外殼與彈窗**：`.sheet-panel`、`ios-popup-card` 與 `.sheet-backdrop` 改由 `--glass-sheet-bg`、`--glass-popup-bg`、`--glass-sheet-top-border` 與 `--glass-sheet-shadow` 提供深淺雙主題透視玻璃層次，淡化遮罩霧度讓背後黑曜石絲綢曲線隱約穿透。
2. **分層玻璃島、凹槽與圓頂鍵盤**：編輯器 `.calc-display`、`.merchant-bar`、`.sheet-cat-grid`、`.meta-bar`、`.note-bar` 與設定 `.inset-group` 統一為半透明玻璃島嶼；輸入框與選擇鈕採內凹暗槽 `--input-tray-*`；`.segmented` 與 `.segmented-thumb` 改為 `border-radius: 999px` 結晶膠囊並維持純 `box-shadow` 描邊以確保 `--seg-count` 滑塊次像素對齊；計算機鍵盤 `.k-btn` 改為立體高光玻璃圓頂，同時鎖定 `4×2` 分類格與 `5×4` 計算機高度。

---

## v0.11.0.5 修訂補充（A 版跨平台 WebGL 凸透鏡水滴光學與加減速液態形變）

1. **選用 A 版跨平台方案（棄用 B 版 Chrome 限定 `feDisplacementMap`）**：
   - 使用者經 `preview-lens-optics.html` 對比 `baseline`（原版）、`A`（WebGL 凸透鏡＋色散邊光）與 `B`（額外疊加 Chrome SVG `<feDisplacementMap>`）後，確認採用 `A` 方案以確保 iPhone Safari PWA 與桌面瀏覽器視覺一致，同時維持正式碼零 `<feDisplacementMap>` 與零 `backdrop-filter: url(` 原則。
2. **異向光學折射與雙層模糊連續性（`createDropletLensRenderer`）**：
   - 水滴 `#glass-tab-lens` 展開基準約為 `1.16 × 1.36` 槽位尺寸，中央區間採柔和 `1.16x` 放大、上下緣收斂壓縮、左右兩肩採 2D 放射狀扇形擴散與三色散；底部軌道 `#glass-tabs-track` 與底層標籤 `#glass-tabs-base-items` 於水滴覆蓋區域以動態 SVG 遮罩（`.has-lens-cutout`）挖空避免雙重疊影。
   - WebGL1 片元着色器（無 WebGL 時自動切換至等價 2D Canvas 備援）重繪軌道邊界，使底軌僅在觸及最左／最右半圓端帽時溫和向內收斂、中段左右採散型放大，且 `#glass-tab-lens` 維持與底軌完全一致的 `blur(2.5px) saturate(145%) brightness(1.04)` 與深／淺色主題調色板。
3. **加減速驅動的液態擠壓拉伸（`stepDropletSpring`）**：
   - 依水平速度微分 `speedAccel` 驅動阻尼形變狀態 `deform`（限制於 `[-1, 1]`）：加速呈 `細長`（`deformX > 1, deformY < 1`）、減速呈 `寬短`（`deformX < 1, deformY > 1`），停靠後完全回穩並移除挖空遮罩。
4. **原型回收**：Validated decision 已整合至正式碼並移除 `preview-lens-optics.html`。

---

## v0.11.0.6 修訂補充（iOS Safari 零閃爍與緊湊膠囊寬度）

1. **膠囊寬度精簡（`#glass-tabs`）**：由撐滿剩餘寬度的 `flex: 1` 改為固定緊湊寬度 `flex: 0 0 auto; width: clamp(196px, 56vw, 224px);`，並設定 `touch-action: none` 避免 iOS 手指橫移搶手勢。
2. **消除 iOS Safari 滑動閃爍與按下瞬間透字（Root-Cause Fix）**：
   - **分離靜態模糊層 `#glass-tabs-backdrop`**：於 `#glass-tabs` 底層新增永不被遮罩、永遠存在且尺寸不動的 `#glass-tabs-backdrop` 負責 `backdrop-filter: blur(2.5px) saturate(145%) brightness(1.04)`；同步移除 `#glass-tabs-track` 與 `#glass-tab-lens` 的 `backdrop-filter`，避免 iOS CoreAnimation `CABackdropLayer` 在動態遮罩或動態縮放上反覆重建造成閃爍。
   - **純 CSS 四層漸層膠囊遮罩**：`.glass-tabs-track.has-lens-cutout` 與 `.glass-tabs-base-items.has-lens-cutout` 改以四層同步漸層與 `mask-composite: subtract, add, add`（`-webkit-mask-composite: source-out, source-over, source-over`）直接吃 `--hole-x/y/w/h` CSS 變數，徹底移除每幀重算 `data:image/svg+xml` 的非同步解碼空白。
   - **固定 WebGL 畫布尺寸＋`preserveDrawingBuffer: true`**：WebGL 畫布尺寸僅於視窗／DPR 初始化或追蹤變動時配置固定最大尺寸，禁止在動畫 `render()` 內更動 `activeCanvas.width/height`；並於啟動及主題／視窗切換後預熱貼圖（`warmup()`）。
   - **按下第一幀防透字契約（`computeDropletVisualState`）**：強制在 `cutoutActive === true` 的每一幀維持 `#glass-tab-lens` 容器 `opacity === 1`，僅讓高光偽元素 `--lens-swell` 隨 `swell` 漸變淡入，確保挖空底層瞬間水滴已完整覆蓋。

---

## v0.11.1.0 & v0.11.1.1 修訂補充（Tier C 配色與方案 A 捲動收合大標題）

1. **分類圖示 C 方案（`~62%` 柔和清透，v0.11.1.0）**：將 `CATEGORY_VISUALS` 與 `CUSTOM_BADGE_PALETTE` 調整為介於霧彩與原生霓虹之間的柔和清透色盤（例如 `飲食 #DA8E31`、`交通 #3285D4`、`居住日用 #3EC06F`），兼顧暗色玻璃底色下的辨識度與柔和質感。
2. **方案 A · iOS 原生大標題隨捲動收合（v0.11.1.1）**：
   - 新增 `computeHeaderCollapseState()` 與 `#compact-ledger-btn`、`#header-curtain`；於頂端時保持完整大標題 `總帳本 ⌄` 與筆數，往下捲動時平滑淡出大標題、將 `總帳本 ⌄` 收合進頂端第一列的 Liquid Glass 膠囊並加強 `backdrop-filter: blur(12px)` 漸層霧化幕，徹底避免與捲上來的明細白字重疊，同時保持 `#ledger-popover` 可從雙入口正常展開。
