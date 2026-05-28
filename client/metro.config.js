const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

config.transformer.minifierConfig = {
  compress: {
    drop_console: true,
    drop_debugger: true,
    pure_funcs: ["console.log", "console.warn"],
    dead_code: true,
    unused: true,
    hoist_funs: true,
    hoist_vars: true,
    if_return: true,
    join_vars: true,
    reduce_vars: true,
    negate_iife: true,
    loops: true,
    booleans: true,
    evaluate: true,
    sequences: true,
    properties: true,
    side_effects: false,
  },
  mangle: true,
  output: {
    comments: false,
    beautify: false,
    preamble: undefined,
  },
};

config.maxWorkers = 4;

module.exports = config;
