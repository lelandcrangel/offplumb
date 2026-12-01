import { defineConfig } from 'vitest/config';

// Some tests make a git repository each, which on a busy Windows machine takes longer than Vitest allows.
export default defineConfig({ test: { testTimeout: 30_000, hookTimeout: 60_000 } });
