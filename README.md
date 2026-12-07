# 智慧防回籠覺鬧鐘系統 V3.0

Python Flask 網頁版。提供鬧鐘管理、每週重複、喚醒強度、漸強音量、震動、起床任務、5 分鐘清醒確認與起床紀錄。

## 功能
- 新增、編輯、刪除、暫停與啟用鬧鐘
- 每日或指定星期重複
- 溫和／標準／強力模式
- 漸強音量與裝置震動（由瀏覽器及裝置支援程度決定）
- 數字排序、反應測試、圖像辨識任務
- 任務完成後 5 分鐘清醒確認，逾時再次提醒
- 起床紀錄
- 本機瀏覽器儲存；鬧鐘與紀錄不會上傳伺服器
- Service Worker 快取基本頁面，提供有限離線載入

## 本機啟動
需求：Python 3.11+

```bash
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

開啟 http://127.0.0.1:5000

## Render 部署
本專案包含 `render.yaml`。在 Render 選擇 New > Blueprint，連結此 Repository，Render 會依設定安裝 requirements 並啟動 Gunicorn。也可手動設定：
- Build Command: `pip install -r requirements.txt`
- Start Command: `gunicorn app:app --bind 0.0.0.0:$PORT --workers 1 --threads 4`

## GitHub Actions
推送到 main 或建立 Pull Request 時，Python CI 會安裝依賴、編譯檢查並執行 pytest。

## 重要限制（請務必閱讀）
這是**瀏覽器網頁鬧鐘，不是 Android/iOS 原生鬧鐘**。要在時間到時提醒，必須讓此頁面保持開啟，且瀏覽器允許音訊、通知與背景執行。瀏覽器關閉、手機鎖定後系統凍結分頁、省電模式或作業系統清理程序時，網頁無法保證準時響鈴。Web Notifications 也不等於鬧鐘級可靠性。若需要關閉瀏覽器仍準時響鈴，應改做原生 Android App 並整合系統 AlarmManager／通知權限。

## 資料與隱私
鬧鐘及紀錄存於該瀏覽器的 localStorage。清除網站資料或更換瀏覽器／裝置會清除或無法同步這些資料。伺服器不提供帳號與跨裝置同步。

## API
- `GET /` 網頁介面
- `GET /health` 健康檢查
- `GET /api/info` 專案資訊
