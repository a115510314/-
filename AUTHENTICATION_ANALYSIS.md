# 簡化版：不需要登入

本專案已改為公開 API，不再實作 Authentication。

## 使用方式

任何人都可以直接呼叫 API，不需要註冊、登入、密碼、Session、Cookie 或 JWT。

## 公開 API

| Method | Path | 說明 |
| --- | --- | --- |
| GET | / | 專案首頁資訊 |
| GET | /health | 健康檢查 |
| GET | /api/info | 公開專案資訊 |

## 程式結構

- `src/server.js`：啟動 Express 伺服器。
- `src/app.js`：定義所有公開 API。
- `test/auth.test.js`：確認 API 不需登入即可存取。
- `.github/workflows/ci.yml`：GitHub Actions 自動測試。

## 安全說明

此版本沒有使用者帳號或私人資料，因此不需要登入驗證。請勿將密碼、私人資料或只有特定人員能看的資料放在公開 API 中。
