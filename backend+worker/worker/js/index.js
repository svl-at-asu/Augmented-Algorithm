const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Each request gets its own library instance and Commander state.
const libraryScript = new vm.Script(
  `(function(module, exports) {\n${fs.readFileSync(path.join(__dirname, "algorithm-visualizer.js"), "utf8")}\n})(module, exports);`,
  { filename: "algorithm-visualizer.js" },
);
const EXECUTION_TIMEOUT_MS = 3000;

exports.handler = async (event) => {
  try {
    const body = typeof event.body === "string" ? JSON.parse(event.body) : event;
    const userCode = body?.code;
    if (typeof userCode !== "string" || !userCode.trim()) {
      return { statusCode: 400, body: { success: false, error: "No code provided" } };
    }

    const libraryModule = { exports: {} };
    const context = vm.createContext({
      console,
      module: libraryModule,
      exports: libraryModule.exports,
    });
    libraryScript.runInContext(context, { timeout: EXECUTION_TIMEOUT_MS });
    const library = libraryModule.exports;
    Object.assign(context, library);
    const userModule = { exports: {} };
    context.module = userModule;
    context.exports = userModule.exports;
    context.require = (name) => {
      if (name === "algorithm-visualizer" || name === "./algorithm-visualizer.js") return library;
      return require(name);
    };
    library.Commander.init();

    new vm.Script(userCode, { filename: "generated-code.js" }).runInContext(context, {
      timeout: EXECUTION_TIMEOUT_MS,
    });
    // Ordinary algorithm code legitimately produces no visualization commands.
    // Never rely on eval's last expression or user-controlled module.exports.
    return {
      statusCode: 200,
      body: { success: true, result: JSON.stringify(library.Commander.commands) },
    };
  } catch (error) {
    let errorMessage = String(error);
    const location = error.stack?.match(/generated-code\.js:(\d+)(?::(\d+))?/);
    if (location) {
      errorMessage += ` (Ln: ${location[1]}${location[2] ? `, Col: ${location[2]}` : ""})`;
    }
    return { statusCode: 400, body: { success: false, error: errorMessage } };
  }
};
