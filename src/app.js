const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const { createDatabase } = require("./db");

const EMAIL_RE = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
const SESSION_COOKIE = "auth.sid";

/** 建立 Express app；注入 DB / session store 可讓整合測試隔離資料。 */
function createApp(options = {}) {
  const app = express();
  const db = options.db || createDatabase();
  const isProduction = process.env.NODE_ENV === "production";
  if (isProduction) app.set("trust proxy", 1);

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(express.json({ limit: "10kb" }));
  app.use(session({
    name: SESSION_COOKIE,
    secret: options.sessionSecret || process.env.SESSION_SECRET || "local-development-only-change-me",
    resave: false,
    saveUninitialized: false,
    store: options.sessionStore,
    cookie: {
      httpOnly: true,
      secure: isProduction,
      sameSite: "strict",
      maxAge: 1000 * 60 * 60 * 2
    }
  }));

  // 同源請求檢查：若瀏覽器送出 Origin，必須與目前 API origin 相符。
  app.use((req, res, next) => {
    if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method) && req.get("origin")) {
      const expected = req.protocol + "://" + req.get("host");
      if (req.get("origin") !== expected) {
        return res.status(403).json({ error: "不允許的請求來源" });
      }
    }
    next();
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "嘗試次數過多，請稍後再試" }
  });

  function requireAuth(req, res, next) {
    if (!req.session.userId) return res.status(401).json({ error: "請先登入" });
    next();
  }

  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  app.post("/api/auth/register", authLimiter, async (req, res, next) => {
    try {
      const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
      const password = req.body.password;
      if (!EMAIL_RE.test(email) || email.length > 254) {
        return res.status(400).json({ error: "請提供有效的電子郵件地址" });
      }
      if (typeof password !== "string" || password.length < 12 || password.length > 128) {
        return res.status(400).json({ error: "密碼長度必須介於 12 到 128 個字元" });
      }
      if (db.findByEmail(email)) return res.status(409).json({ error: "此電子郵件已註冊" });

      // bcrypt 加入 salt 後雜湊；資料庫不保存明文密碼。
      const passwordHash = await bcrypt.hash(password, 12);
      const user = db.createUser(email, passwordHash);
      req.session.regenerate((err) => {
        if (err) return next(err);
        req.session.userId = user.id;
        req.session.save((saveErr) => {
          if (saveErr) return next(saveErr);
          res.status(201).json({ user: { id: user.id, email: user.email } });
        });
      });
    } catch (error) {
      if (error.code === "SQLITE_CONSTRAINT_UNIQUE") return res.status(409).json({ error: "此電子郵件已註冊" });
      next(error);
    }
  });

  app.post("/api/auth/login", authLimiter, async (req, res, next) => {
    try {
      const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
      const password = typeof req.body.password === "string" ? req.body.password : "";
      const user = db.findByEmail(email);
      // 統一錯誤訊息，避免洩漏帳號是否存在。
      const valid = user ? await bcrypt.compare(password, user.password_hash) : false;
      if (!valid) return res.status(401).json({ error: "電子郵件或密碼錯誤" });

      // 登入後輪替 Session ID，降低 Session Fixation 風險。
      req.session.regenerate((err) => {
        if (err) return next(err);
        req.session.userId = user.id;
        req.session.save((saveErr) => {
          if (saveErr) return next(saveErr);
          res.json({ user: { id: user.id, email: user.email } });
        });
      });
    } catch (error) { next(error); }
  });

  app.post("/api/auth/logout", requireAuth, (req, res, next) => {
    req.session.destroy((err) => {
      if (err) return next(err);
      res.clearCookie(SESSION_COOKIE, { httpOnly: true, secure: isProduction, sameSite: "strict" });
      res.status(204).end();
    });
  });

  app.get("/api/auth/me", requireAuth, (req, res) => {
    const user = db.findPublicById(req.session.userId);
    if (!user) return req.session.destroy(() => res.status(401).json({ error: "登入狀態已失效" }));
    res.json({ user });
  });

  app.use((err, _req, res, _next) => {
    // 不將 stack trace、SQL 或內部設定回傳給用戶端。
    console.error(err);
    res.status(500).json({ error: "伺服器發生錯誤" });
  });
  return { app, db };
}
module.exports = { createApp };
