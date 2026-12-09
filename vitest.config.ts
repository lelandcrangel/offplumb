import { configDefaults, defineConfig } from 'vitest/config';

// Some tests make a git repository each, which on a busy Windows machine takes longer than Vitest allows.
// The accuracy loop's hooks have a test script of their own, run with node, not Vitest.
export default defineConfig({ test: { testTimeout: 30_000, hookTimeout: 60_000, exclude: [...configDefaults.exclude, '.claude/**'] } });
