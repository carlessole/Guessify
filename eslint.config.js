// ESLint configuration (flat config): https://eslint.org/docs/latest/use/configure/
import js from '@eslint/js';
import globals from 'globals';

export default [
  {
    // Third-party code, copied as-is.
    ignores: ['public/vendor/'],
  },
  js.configs.recommended,
  {
    // App code: ES modules that run in the browser.
    files: ['public/js/**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser },
    },
  },
  {
    // Tooling config and tests: run in Node.
    files: ['*.config.js', 'test/**/*.js'],
    languageOptions: {
      sourceType: 'module',
      globals: { ...globals.node },
    },
  },
];
