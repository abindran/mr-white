const { getDefaultConfig } = require("expo/metro-config");

const { stableModuleIdFor } = require("./scripts/stable-module-id.cjs");

const projectRoot = __dirname;
const config = getDefaultConfig(projectRoot);

config.serializer = {
  ...config.serializer,
  createModuleIdFactory: () => (modulePath) =>
    stableModuleIdFor(projectRoot, modulePath),
};

module.exports = config;
