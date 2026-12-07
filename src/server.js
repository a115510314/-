const path = require("node:path");
const fs = require("node:fs");
const session = require("express-session");
const SQLiteStore = require("connect-sqlite3")(session);
const { createApp } = require("./app");

const isProduction = process.env.NODE_ENV === "production";
if (isProduction && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32)) {
  throw new Error("正式環境必須設定至少 32 個字元的 SESSION_SECRET");
}
const sessionFile = process.env.SESSION_DB_FILE || "./data/sessions.sqlite";
fs.mkdirSync(path.dirname(path.resolve(sessionFile)), { recursive: true });
const sessionStore = new SQLiteStore({
  db: path.basename(sessionFile),
  dir: path.dirname(path.resolve(sessionFile)),
  table: "sessions",
  concurrentDB: true
});

const { app } = createApp({ sessionStore });
const port = Number(process.env.PORT) || 3000;
const server = app.listen(port, () => console.log("Authentication API listening on port " + port));

function shutdown() {
  server.close(() => sessionStore.close(() => process.exit(0)));
}
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
