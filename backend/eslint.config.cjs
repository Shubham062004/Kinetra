const eslint = require('@eslint/js');
const tseslint = require('typescript-eslint');

module.exports = tseslint.config(
    { ignores: ['dist/**', 'node_modules/**'] },
    { files: ['**/*.ts'], extends: [eslint.configs.recommended, ...tseslint.configs.recommended] },
);
