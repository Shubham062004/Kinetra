const { AndroidConfig, withAndroidManifest } = require('expo/config-plugins');

module.exports = ({ config }) => {
  const androidConfig = withAndroidManifest(config, (mod) => {
    const application = AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults);
    application.$['android:usesCleartextTraffic'] = 'false';
    return mod;
  });
  const web = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim();
  const ios = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim();
  if (!web || !ios) return androidConfig;

  const plugin = '@react-native-google-signin/google-signin';
  const iosUrlScheme = ios?.split('.').reverse().join('.');
  return {
    ...androidConfig,
    plugins: [...(config.plugins ?? []), [plugin, { iosUrlScheme }]],
  };
};
