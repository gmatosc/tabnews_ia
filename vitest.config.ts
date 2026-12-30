import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    expect: {
      requireAssertions: true,
    },
    fileParallelism: false,
    hookTimeout: 70_000,
    testTimeout: 10_000,
  },
});
