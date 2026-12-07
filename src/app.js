const express = require("express");
const helmet = require("helmet");

/**
 * 建立公開 API。
 * 這個版本刻意不使用登入、帳號、密碼、Session 或 Cookie。
 * 所有公開路由都可以直接呼叫。
 */
function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet());
  app.use(express.json({ limit: "10kb" }));

  // 首頁：說明服務不需要登入。
  app.get("/", (_req, res) => {
    res.json({
      name: "Course Project API",
      message: "此服務不需要登入，任何人都可以直接使用。",
      endpoints: ["/health", "/api/info"]
    });
  });

  // 健康檢查：部署平台可用此路由確認服務是否正常。
  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // 公開資訊 API：不檢查使用者身分，也不要求 Token。
  app.get("/api/info", (_req, res) => {
    res.json({
      title: "程式設計期末作業",
      access: "public",
      loginRequired: false
    });
  });

  // 統一處理錯誤，不把伺服器內部細節傳給使用者。
  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: "伺服器發生錯誤" });
  });

  return app;
}

module.exports = { createApp };
