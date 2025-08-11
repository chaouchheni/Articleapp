// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Configuration pour supporter AWS SDK
config.resolver.alias = {
  ...config.resolver.alias,
  crypto: 'react-native-crypto-js',
};

config.resolver.platforms = ['native', 'android', 'ios', 'web'];

module.exports = config;