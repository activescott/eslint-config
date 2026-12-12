export default {
  preset: "ts-jest",
  testEnvironment: "node",
  setupFiles: [],
  transform: {
    "^.+.spec.ts?$": ["ts-jest", { tsconfig: "tsconfig.jest.json" }],
  },
  collectCoverageFrom: ["src/**/*.ts"],
  testTimeout: 60_000,
  testPathIgnorePatterns: ["/node_modules/"],
}
