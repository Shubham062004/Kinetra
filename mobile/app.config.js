module.exports = ({ config }) => {
  const web = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim();
  const ios = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim();
  if (!web || !ios) return config;

  const plugin = '@react-native-google-signin/google-signin';
  const iosUrlScheme = ios?.split('.').reverse().join('.');
  return {
    ...config,
    plugins: [...(config.plugins ?? []), [plugin, { iosUrlScheme }]],
  };
};
