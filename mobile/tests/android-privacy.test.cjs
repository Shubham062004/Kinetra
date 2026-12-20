const { expo } = require('../app.json');

test('Android backup is disabled and only necessary workout and app permissions are retained', () => {
  expect(expo.android.allowBackup).toBe(false);
  expect(expo.android.permissions).toEqual(['android.permission.CAMERA']);
  expect(expo.android.blockedPermissions).toEqual(expect.arrayContaining([
    'android.permission.RECORD_AUDIO',
    'android.permission.READ_EXTERNAL_STORAGE',
    'android.permission.WRITE_EXTERNAL_STORAGE',
    'android.permission.SYSTEM_ALERT_WINDOW',
    'android.permission.USE_BIOMETRIC',
    'android.permission.USE_FINGERPRINT',
  ]));
  const camera = expo.plugins.find(entry => Array.isArray(entry) && entry[0] === 'expo-camera');
  expect(camera[1].recordAudioAndroid).toBe(false);
});

test('release config installs an Android manifest policy for cleartext traffic', () => {
  const apply = require('../app.config');
  const configured = apply({ config: { ...expo } });
  expect(configured.mods?.android?.manifest).toBeInstanceOf(Function);
});
