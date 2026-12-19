import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Only run CROP-owned tests. The repository vendors OpenZeppelin's full
    // Solidity/Hardhat JavaScript test suite under lib/, which is not a Vitest suite.
    include: ["lib/**/*.test.ts", "app/**/*.test.ts", "lib/**/*.spec.ts", "app/**/*.spec.ts"],
    exclude: ["lib/openzeppelin-contracts/**", "contracts/**", "node_modules/**"],
    environment: "node",
    testTimeout: 15_000,
  },
});
