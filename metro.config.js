const { getDefaultConfig } = require('@expo/metro-config');

const config = getDefaultConfig(__dirname);

// The fix for Firebase Auth crash
config.resolver.unstable_enablePackageExports = false;

module.exports = config;
