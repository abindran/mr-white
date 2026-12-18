const { createHash } = require("node:crypto");
const path = require("node:path");

/**
 * Builds a stable Metro module id from a path relative to the project
 * root, or from the `node_modules/` suffix when present.
 * @param {string} projectRoot Absolute project root.
 * @param {string} modulePath Absolute module path from Metro.
 * @returns {number} Stable unsigned 32-bit module id.
 */
function stableModuleIdFor(projectRoot, modulePath) {
  let key = path.relative(projectRoot, modulePath).split(path.sep).join("/");
  const marker = "node_modules/";
  const index = key.indexOf(marker);
  if (index !== -1) {
    key = key.slice(index);
  }
  const digest = createHash("sha256").update(key).digest();
  return digest.readUInt32BE(0);
}

module.exports = { stableModuleIdFor };
