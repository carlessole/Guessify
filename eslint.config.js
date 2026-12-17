// ESLint configuration (flat config): https://eslint.org/docs/latest/use/configure/
import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  {
    // App code: runs in the browser.
    files: ['js/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'script',
      globals: { ...globals.browser },
    },
  },
  {
    // Tooling config files: run in Node.
    files: ['*.config.js'],
    languageOptions: {
      sourceType: 'module',
      globals: { ...globals.node },
    },
  },
];
