import type { TestingLibraryMatchers } from "@testing-library/jest-dom/matchers";

declare global {
  // @types/jest exposes the global `expect` used in many tests; mirror the
  // jest-dom/Vitest matcher augmentation for that global surface too.
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace jest {
    interface Matchers<R, T = {}> extends TestingLibraryMatchers<T, R> {}
  }
}
