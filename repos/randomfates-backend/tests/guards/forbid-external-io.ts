import { afterAll, beforeAll, jest } from "@jest/globals";

const originalFetch = globalThis.fetch;

beforeAll(() => {
  Object.defineProperty(globalThis, "fetch", {
    configurable: true,
    writable: true,
    value: jest.fn(() => {
      throw new Error("I1-A prohíbe cualquier acceso de red mediante fetch");
    }),
  });
});

afterAll(() => {
  Object.defineProperty(globalThis, "fetch", {
    configurable: true,
    writable: true,
    value: originalFetch,
  });
});
