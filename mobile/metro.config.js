const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);
config.watchFolders.push(require('path').resolve(__dirname, '../backend/src/shared'));

module.exports = withNativeWind(config, { input: "./global.css" });
