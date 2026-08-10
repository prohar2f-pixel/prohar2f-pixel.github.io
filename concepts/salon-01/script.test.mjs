import test from "node:test";
import assert from "node:assert/strict";

import { validateBooking } from "./script.js";


test("rejects booking without explicit demo consent", () => {
  const result = validateBooking({
    name: "Анна",
    phone: "+7 978 000-00-00",
    service: "Уход для лица",
    demoConsent: false,
  });

  assert.equal(result.valid, false);
  assert.equal(result.errors.demoConsent, "Подтвердите демонстрационный режим");
});


test("accepts complete demo booking locally", () => {
  const result = validateBooking({
    name: "Анна",
    phone: "+7 978 000-00-00",
    service: "Уход для лица",
    demoConsent: true,
  });

  assert.deepEqual(result, { valid: true, errors: {} });
});


test("rejects incomplete identity and service fields", () => {
  const result = validateBooking({
    name: " ",
    phone: "123",
    service: "",
    demoConsent: true,
  });

  assert.equal(result.valid, false);
  assert.deepEqual(Object.keys(result.errors).sort(), ["name", "phone", "service"]);
});
