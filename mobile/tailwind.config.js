const { tokens } = require('jiti')(__filename)('./src/shared/theme/tokens.ts');
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.tsx'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        ...Object.fromEntries(Object.keys(tokens.dark).map((k) => [k, 'var(--' + k + ')'])),
        volt: tokens.volt,
        ink: tokens.ink,
      },
      fontFamily: Object.fromEntries(Object.entries(tokens.font).map(([k, v]) => [k, [v]])),
      borderRadius: Object.fromEntries(Object.entries(tokens.radius).map(([k, v]) => [k, v + 'px'])),
      spacing: Object.fromEntries(tokens.spacing.map((n) => [n / 4, n + 'px'])),
      fontSize: Object.fromEntries(Object.entries(tokens.type).map(([k, v]) => [k, v + 'px'])),
    },
  },
};
