const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
const projectRoot = __dirname;

// Only ignore this app's build outputs — never node_modules/*/dist
config.resolver.blockList = [
  new RegExp(`${projectRoot.replace(/[/\\]/g, "[/\\\\]")}[/\\\\]android[/\\\\].*`),
  new RegExp(`${projectRoot.replace(/[/\\]/g, "[/\\\\]")}[/\\\\]ios[/\\\\].*`),
  new RegExp(`${projectRoot.replace(/[/\\]/g, "[/\\\\]")}[/\\\\]dist[/\\\\].*`),
];

module.exports = config;
