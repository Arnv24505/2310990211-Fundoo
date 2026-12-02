import nextJest from "next/jest.js"
const createJestConfig = nextJest({dir: "./"});

export default createJestConfig({
    rootDir: "../..",
    testEnvironment: "jsdom",
    setupFiles: ["<rootDir>/src/test/jest.env.ts"],
    setupFilesAfterEnv: ["<rootDir>/src/test/jest.setup.ts"],
    moduleNameMapper: {"^@/(.*)$": "<rootDir>/src/$1"},
    testPathIgnorePatterns: ["node_modules/", "/.next/", "/e2e/"]
})