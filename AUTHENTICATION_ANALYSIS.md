# Authentication 設計與程式碼分析

## 1. 原始 Repository 現況

導入前 repository 僅有 README，內容為「程式設計期末作業」，沒有既有登入程式、框架、API、資料庫或 authentication 文件。因此，本文件說明的是**本次新增的參考實作**，不是原始程式碼中已存在的流程。

## 2. 元件與責任

| 元件 | 職責 |
| --- | --- |
| Express 5 | HTTP 路由、中介軟體與 API 回應 |
| Helmet | 設定常見 HTTP 安全標頭 |
| express-session | 建立、讀取、輪替及銷毀登入 Session |
| connect-sqlite3 | 將 Session 持久化到 SQLite |
| better-sqlite3 | 儲存使用者帳號與密碼雜湊 |
| bcryptjs | 單向密碼雜湊與密碼驗證 |
| express-rate-limit | 限制登入／註冊嘗試頻率 |
| Supertest + node:test | API 整合測試 |
| GitHub Actions | push / pull request 時自動執行測試 |

## 3. Request Flow

### 註冊：POST /api/auth/register

1. Express 解析 JSON，Helmet 設定安全標頭。
2. 檢查 email 格式、密碼長度及請求來源。
3. Rate limiter 限制短時間內的註冊嘗試。
4. 查詢 SQLite，確認 email 尚未使用。
5. bcrypt 加入 salt 並雜湊密碼；資料庫只保存雜湊。
6. 建立使用者，輪替 Session ID，將 user ID 寫入伺服器端 Session。
7. 回傳公開使用者欄位，不回傳密碼或密碼雜湊。

### 登入：POST /api/auth/login

1. 依 email 查詢使用者。
2. 使用 bcrypt.compare 比對輸入密碼與資料庫雜湊。
3. 失敗時回傳一致訊息，避免洩漏帳號是否存在。
4. 成功時重新產生 Session ID，寫入 user ID 並保存 Session。
5. 瀏覽器收到 HttpOnly Session Cookie；前端不會取得密碼雜湊。

### 取得登入者：GET /api/auth/me

1. 瀏覽器自動附上 Session Cookie。
2. express-session 以 Session ID 查詢伺服器端 Session Store。
3. 從 Session 取出 user ID，再查詢使用者公開欄位。
4. 未登入或 Session 失效時回傳 HTTP 401。

### 登出：POST /api/auth/logout

1. 確認請求具有有效 Session。
2. 在伺服器端銷毀 Session。
3. 清除瀏覽器 Cookie，回傳 HTTP 204。

## 4. Credentials / Tokens 如何處理

- **密碼**：只在註冊／登入 request body 中短暫傳送；正式部署必須使用 HTTPS。伺服器使用 bcrypt 雜湊後才存入 SQLite。
- **Password hash**：留在資料庫，不回傳前端。登入使用 bcrypt.compare，不解密密碼。
- **Session ID**：由 express-session 產生，透過 Cookie 傳遞；實際登入狀態保存在伺服器端 SQLite Session Store。
- **Cookie**：設定 HttpOnly、SameSite=Strict；正式環境 Secure=true，僅透過 HTTPS 傳送。
- **Session secret**：正式環境由 SESSION_SECRET 環境變數注入，至少 32 字元；不得提交真實密鑰到 GitHub。
- **JWT / OAuth access token**：本方案不使用 JWT 或 OAuth，因此沒有 JWT 或 OAuth token flow。

## 5. API 一覽

| Method | Path | 說明 |
| --- | --- | --- |
| GET | /health | 健康檢查 |
| POST | /api/auth/register | 建立帳號並登入 |
| POST | /api/auth/login | 登入 |
| GET | /api/auth/me | 取得目前登入者 |
| POST | /api/auth/logout | 登出並銷毀 Session |

## 6. 本機執行

需要 Node.js 22 或更新版本。

```bash
npm install
cp .env.example .env
```

編輯 .env，將 SESSION_SECRET 換成至少 32 字元的隨機密鑰，再啟動：

```bash
npm start
```

API 預設在 http://localhost:3000。執行測試：

```bash
npm test
```

## 7. 安全限制與後續工作

1. 正式環境務必設定 NODE_ENV=production、強隨機 SESSION_SECRET，並使用 HTTPS。
2. 若前後端分離且跨網域部署，需重新設計 CORS、Cookie SameSite 與 CSRF 保護；不要直接放寬 Origin 檢查。
3. 正式部署需搭配資料庫備份、監控、日誌保護與密碼重設流程。
4. 此範例尚未實作 email 驗證、忘記密碼、多因素驗證、OAuth、帳號鎖定或管理員角色。
5. 若部署到無持久化磁碟的 Serverless 平台，應改用託管資料庫與共享 Session Store。
