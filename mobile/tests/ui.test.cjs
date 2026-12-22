const { readdirSync, readFileSync, statSync } = require('node:fs');
const { join } = require('node:path');

function collectSourceFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      results.push(...collectSourceFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry)) {
      results.push(full);
    }
  }
  return results;
}

test('Pressable components never use callback style props (react-native-css-interop bug)', () => {
  const srcRoot = join(__dirname, '..', 'src');
  const offenders = [];
  for (const file of collectSourceFiles(srcRoot)) {
    const source = readFileSync(file, 'utf8');
    if (/style=\{\s*\(/.test(source) || /style=\{\s*function\b/.test(source)) {
      offenders.push(file);
    }
  }
  expect(offenders).toEqual([]);
});

test('NavigationBar button contrast matches theme polarity', () => {
  const themeFile = join(__dirname, '..', 'src', 'shared', 'theme', 'index.tsx');
  const source = readFileSync(themeFile, 'utf8');
  expect(source).toContain("<NavigationBar style={t.dark ? 'light' : 'dark'} />");
});
