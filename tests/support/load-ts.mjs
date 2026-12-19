import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const require = createRequire(import.meta.url);

export function loadSource(path, mocks = {}, globals = {}) {
  const source = readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const loadedModule = { exports: {} };
  runInNewContext(outputText, {
    module: loadedModule, exports: loadedModule.exports, URL, AbortController, DOMException, FormData,
    setTimeout, clearTimeout, Event, ...globals,
    require: (name) => Object.hasOwn(mocks, name) ? mocks[name] : require(name),
  });
  return loadedModule.exports;
}
