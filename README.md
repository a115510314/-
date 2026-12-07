# 程式設計期末作業：公開 API

這是一個簡單的 Node.js + Express 專案。**不需要登入、不需要註冊，也不需要帳號、密碼或 Token**，任何人都可以直接使用。

## 快速開始

需求：Node.js 20 或更新版本。

```bash
npm install
npm start
```

啟動後開啟 http://localhost:3000 即可使用。

## 公開 API

| Method | Path | 說明 |
| --- | --- | --- |
| GET | / | 專案首頁資訊 |
| GET | /health | 確認服務是否正常 |
| GET | /api/info | 取得公開專案資訊 |

以上 API 都不需要登入，也不需要在 Header 放 Token。

## 測試

```bash
npm test
```

GitHub Actions 會在推送到 main 或建立 Pull Request 時自動執行測試。
