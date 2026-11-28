import test from "node:test";
import assert from "node:assert/strict";
import { validateProductInput } from "../src/utils/productValidation.js";

const validInput = {
  name: "Desk Lamp",
  description: "An adjustable reading lamp.",
  category: " Home ",
  image: "https://example.com/lamp.jpg",
  price: 2499,
  stock: 8,
  rating: 4.5,
};

test("normalizes catalog fields and ignores untrusted properties", () => {
  const { product, errors } = validateProductInput({ ...validInput, isAdmin: true });

  assert.deepEqual(errors, []);
  assert.equal(product.category, "home");
  assert.equal("isAdmin" in product, false);
});

test("rejects negative stock and invalid image protocols", () => {
  const { product, errors } = validateProductInput({
    ...validInput,
    stock: -1,
    image: "javascript:alert(1)",
  });

  assert.equal(product, null);
  assert.ok(errors.some((error) => error.includes("Stock")));
  assert.ok(errors.some((error) => error.includes("http or https")));
});

test("rejects non-integer stock and out-of-range ratings", () => {
  const { product, errors } = validateProductInput({
    ...validInput,
    stock: 1.5,
    rating: 5.1,
  });

  assert.equal(product, null);
  assert.ok(errors.some((error) => error.includes("whole number")));
  assert.ok(errors.some((error) => error.includes("between 0 and 5")));
});
