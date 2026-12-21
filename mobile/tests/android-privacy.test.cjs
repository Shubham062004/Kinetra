const { expo } = require('../app.json');
const { execFileSync } = require('node:child_process');
const { mkdtempSync, existsSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');

test('Expo can unpack the SDK Android template used by EAS prebuild', () => {
  const directory = mkdtempSync(join(tmpdir(), 'kinetra-prebuild-'));
  try {
    // Run the SDK's Node CLI in its normal environment, outside the React Native preset.
    execFileSync(process.execPath, ['-e', `
      const { createRequire } = require('node:module');
      const expoRequire = createRequire(require.resolve('expo/package.json'));
      const { resolveLocalTemplateAsync } = expoRequire('@expo/cli/build/src/prebuild/resolveLocalTemplate');
      resolveLocalTemplateAsync({
        templateDirectory: process.argv[1],
        projectRoot: process.cwd(),
        exp: require('./app.json').expo,
      }).catch(error => { console.error(error.message); process.exitCode = 1; });
    `, directory], { cwd: join(__dirname, '..'), stdio: 'pipe' });
    expect(existsSync(join(directory, 'android', 'app', 'build.gradle'))).toBe(true);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}, 30000);

test('Metro reads PNG dimensions from a file path during Android export', () => {
  const checkAsset = `
    const { getAssetData } = require('metro/private/Assets');
    const localPath = 'assets/images/icon.png';
    getAssetData(require('node:path').resolve(localPath), localPath, [], 'android', '/assets')
      .then(({ width, height }) => require('node:assert/strict').deepEqual([width, height], [1024, 1024]));
  `;
  execFileSync(process.execPath, ['-e', checkAsset], { cwd: join(__dirname, '..'), stdio: 'pipe' });
}, 30000);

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
