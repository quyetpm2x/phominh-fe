module.exports = {
  root: true,
  extends: ['@pho-minh/eslint-config', 'next/core-web-vitals'],
  ignorePatterns: ['.next/**', 'next-env.d.ts'],
  rules: {
    'react/react-in-jsx-scope': 'off',
    'react/prop-types': 'off',
  },
  overrides: [
    {
      files: ['**/*.ts', '**/*.tsx'],
      parserOptions: {
        project: './tsconfig.json',
        tsconfigRootDir: __dirname,
      },
    },
    {
      // Presentational JSX grows with content, not complexity. Raised, not disabled.
      files: ['components/**/*.tsx'],
      rules: {
        'max-lines-per-function': ['warn', { max: 150, skipBlankLines: true, skipComments: true }],
      },
    },
    {
      // page.tsx is the route composition root; match the max-lines cap instead of splitting pages.
      files: ['app/**/page.tsx'],
      rules: {
        'max-lines-per-function': ['warn', { max: 300, skipBlankLines: true, skipComments: true }],
      },
    },
  ],
};
