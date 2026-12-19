module.exports = function (api) {
  const production = api.env('production');
  return {
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel'],
    plugins: [...(production ? ['transform-remove-console'] : []), 'react-native-reanimated/plugin'],
  };
};
