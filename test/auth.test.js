const test = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const { createApp } = require("../src/app");

const app = createApp();

test("首頁公開，不需要登入", async () => {
  const response = await request(app).get("/");
  assert.equal(response.status, 200);
  assert.equal(response.body.loginRequired, undefined);
  assert.match(response.body.message, /不需要登入/);
});

test("健康檢查 API 可直接存取", async () => {
  const response = await request(app).get("/health");
  assert.equal(response.status, 200);
  assert.equal(response.body.status, "ok");
});

test("公開資訊 API 不需要帳號、密碼或 Token", async () => {
  const response = await request(app).get("/api/info");
  assert.equal(response.status, 200);
  assert.equal(response.body.loginRequired, false);
  assert.equal(response.body.access, "public");
});
