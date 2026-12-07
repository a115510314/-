const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const { createApp } = require("../src/app");
const { createDatabase } = require("../src/db");

test("註冊、登入狀態查詢與登出完整流程", async () => {
  const db = createDatabase(":memory:");
  const { app } = createApp({ db, sessionSecret: "test-secret-long-enough-for-automated-tests" });
  const agent = request.agent(app);

  const register = await agent.post("/api/auth/register").send({
    email: "student@example.com",
    password: "correct-horse-battery"
  });
  assert.equal(register.status, 201);
  assert.equal(register.body.user.email, "student@example.com");

  const me = await agent.get("/api/auth/me");
  assert.equal(me.status, 200);
  assert.equal(me.body.user.email, "student@example.com");

  const logout = await agent.post("/api/auth/logout");
  assert.equal(logout.status, 204);
  assert.equal((await agent.get("/api/auth/me")).status, 401);

  // 再次登入，確認登入端點也能建立新的有效 Session。
  const login = await agent.post("/api/auth/login").send({
    email: "student@example.com", password: "correct-horse-battery"
  });
  assert.equal(login.status, 200);
  assert.equal((await agent.get("/api/auth/me")).status, 200);
  db.close();
});

test("拒絕過短密碼與錯誤密碼", async () => {
  const db = createDatabase(":memory:");
  const { app } = createApp({ db, sessionSecret: "test-secret-long-enough-for-automated-tests" });

  const invalid = await request(app).post("/api/auth/register").send({
    email: "student@example.com", password: "short"
  });
  assert.equal(invalid.status, 400);

  await request(app).post("/api/auth/register").send({
    email: "student@example.com", password: "correct-horse-battery"
  });
  const login = await request(app).post("/api/auth/login").send({
    email: "student@example.com", password: "wrong-password"
  });
  assert.equal(login.status, 401);
  db.close();
});

test("未登入不能取得個人資料", async () => {
  const db = createDatabase(":memory:");
  const { app } = createApp({ db, sessionSecret: "test-secret-long-enough-for-automated-tests" });
  assert.equal((await request(app).get("/api/auth/me")).status, 401);
  db.close();
});
