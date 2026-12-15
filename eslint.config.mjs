import { browser } from '@ugrc/eslint-config';

export default [
  { ignores: ['playwright-report/**', 'test-results/**'] },
  ...browser,
  {
    // eslint-plugin-react's version detection uses context.getFilename(), removed in ESLint 10.
    settings: {
      react: {
        version: '19.3.1',
      },
    },
  },
];
