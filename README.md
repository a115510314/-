# 程式設計期末作業：Authentication 範例

本 repository 原先只有課程作業說明，沒有既有登入程式。本次新增一套 Node.js / Express 認證 API，作為 Authentication 設計與實作範例。

## 功能

- 使用者註冊、登入、登出
- 取得目前登入使用者
- bcrypt 密碼雜湊，不儲存明文密碼
- SQLite 使用者資料庫與伺服器端 Session Store
- HttpOnly、SameSite Cookie；正式環境啟用 Secure Cookie
- 登入／註冊速率限制與基本 Origin 檢查
- GitHub Actions 自動測試

## 執行

需求：Node.js 22 或更新版本。

```bash
npm install
cp .env.example .env
```

編輯 .env，將 SESSION_SECRET 改為至少 32 字元的隨機密鑰，再執行：

```bash
npm start
```

伺服器預設網址：http://localhost:3000

## API

| Method | Path | 用途 |
| --- | --- | --- |
| GET | /health | 健康檢查 |
| POST | /api/auth/register | 註冊（JSON: email, password） |
| POST | /api/auth/login | 登入（JSON: email, password） |
| GET | /api/auth/me | 取得登入者（需 Cookie） |
| POST | /api/auth/logout | 登出（需 Cookie） |

密碼至少 12 個字元。登入後，HTTP client 必須保存並在後續請求附上 Session Cookie。

## 測試

```bash
npm test
```

GitHub Actions 會在推送至 main 或建立 Pull Request 時自動執行測試。

詳細元件、request flow、credentials / tokens 處理方式及安全限制，請參考 [AUTHENTICATION_ANALYSIS.md](AUTHENTICATION_ANALYSIS.md)。

> 正式環境請使用 HTTPS、設定強隨機 SESSION_SECRET，並確認部署平台提供持久化儲存。本專案是課程示範骨架，尚非完整商業級身份系統。
