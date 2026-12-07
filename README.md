# 智慧防回籠覺鬧鐘系統 V3.0｜靜態測試版

本版本是純前端靜態網頁，使用 HTML、CSS、JavaScript。程式碼放在 GitHub，透過 GitHub Pages 開啟。

## 不需要伺服器
- 不需要 Flask、Python、Node.js、API 或資料庫。
- 網頁直接在使用者瀏覽器執行。
- 鬧鐘測試設定只存在該瀏覽器的 localStorage，不會上傳。
- 音效由瀏覽器 Web Audio API 播放；震動需裝置與瀏覽器支援。

## 啟用 GitHub Pages
1. 開啟此 Repository 的 **Settings**。
2. 左側選擇 **Pages**。
3. 在 **Build and deployment** 的 **Source** 選擇 **Deploy from a branch**。
4. Branch 選 **main**，資料夾選 **/(root)**，按 **Save**。
5. 等待 GitHub Pages 部署完成，頁面會顯示公開網址。

首頁檔案是根目錄的 `index.html`。

## 本機測試
直接用瀏覽器開啟 `index.html` 即可。

## 限制
這是測試網頁，不是手機原生鬧鐘。瀏覽器關閉、裝置休眠、省電模式或背景分頁被系統暫停時，無法保證準時響鈴。localStorage 資料只屬於目前瀏覽器與裝置。
