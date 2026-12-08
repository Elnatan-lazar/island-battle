import globals from 'globals';
// The game parts share one scope, so lint the joined file (npm run lint builds it first).
export default [{
  files: ['.lint/**/*.js', 'src/platform/**/*.js', 'src/main.js'],
  languageOptions: { ecmaVersion: 2022, sourceType: 'module', globals: { ...globals.browser, __APP_VERSION__: 'readonly' } },
  rules: { 'no-undef': 'error', 'no-dupe-keys': 'error', 'no-const-assign': 'error', 'no-redeclare': 'error', 'no-unreachable': 'warn' },
}];
