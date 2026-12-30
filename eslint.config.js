import js from '@eslint/js';
import typescript from 'typescript-eslint';
import nextPlugin from '@next/eslint-plugin-next';
import vitest from '@vitest/eslint-plugin';

export default [
  {
    ignores: ['node_modules/', '.next/', 'out/', 'build/', '.git/'],
  },
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    languageOptions: {
      sourceType: 'module',
      ecmaVersion: 2024,
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
  },
  ...typescript.configs.recommended,
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    plugins: {
      '@next/next': nextPlugin,
    },
    rules: {
      ...js.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
    },
  },
  {
    files: ['tests/**/*.test.ts'],
    ...vitest.configs.recommended,
  },
];
