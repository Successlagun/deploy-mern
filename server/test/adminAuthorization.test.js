import test from "node:test";
import assert from "node:assert/strict";
import { adminRequired } from "../src/middleware/auth.js";

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test("denies authenticated users without the admin role", () => {
  const response = createResponse();
  let nextCalled = false;

  adminRequired({ user: { isAdmin: false } }, response, () => {
    nextCalled = true;
  });

  assert.equal(response.statusCode, 403);
  assert.equal(response.body.error, "Administrator access required");
  assert.equal(nextCalled, false);
});

test("allows administrator requests to continue", () => {
  const response = createResponse();
  let nextCalled = false;

  adminRequired({ user: { isAdmin: true } }, response, () => {
    nextCalled = true;
  });

  assert.equal(response.statusCode, 200);
  assert.equal(nextCalled, true);
});
