import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const withStories = process.env.VITEST_STORYBOOK === 'true' || process.env.STORYBOOK_TESTS === '1';

export default defineConfig({
    plugins: [react()],
    test: {
        projects: [
            {
                extends: true,
                test: {
                    name: 'unit',
                    environment: 'jsdom',
                    globals: true,
                    setupFiles: ['./src/test/setup.ts'],
                    include: ['src/**/*.test.{ts,tsx}'],
                },
            },
            ...(withStories
                ? [
                      {
                          extends: true,
                          plugins: [storybookTest({ configDir: path.join(dirname, '.storybook') })],
                          test: {
                              name: 'storybook',
                              browser: {
                                  enabled: true,
                                  headless: true,
                                  provider: playwright({}),
                                  instances: [{ browser: 'chromium' as const }],
                              },
                          },
                      },
                  ]
                : []),
        ],
    },
});
