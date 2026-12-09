import pluginAstro from 'eslint-plugin-astro';
import tseslint from 'typescript-eslint';
import * as astroParser from 'astro-eslint-parser';

export default [
  { ignores: ['dist/', 'node_modules/', '.astro/'] },
  ...tseslint.configs.recommended,
  ...pluginAstro.configs.recommended,
  {
    files: ['**/*.astro'],
    languageOptions: {
      parser: astroParser,
      parserOptions: {
        extraFileExtensions: ['.astro'],
      },
    },
    rules: {
      'astro/no-unused-define-vars-in-style': 'warn',
      'astro/missing-client-only-directive-value': 'warn',
    },
  },
  {
    files: ['**/*.ts', '**/*.js'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    },
  },
];
