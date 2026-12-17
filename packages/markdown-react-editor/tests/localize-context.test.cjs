const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const ts = require("typescript");
const source = readFileSync(path.join(__dirname, "../context/localize-context.tsx"), "utf8");
const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX }
}).outputText;
const moduleUnderTest = { exports: {} };
let contextValue = null;
const react = {
    createContext: () => ({ Provider: Symbol("Provider") }),
    useContext: () => contextValue,
};
new Function("require", "module", "exports", code)(
    name => name === "react" ? react : require(name), moduleUnderTest, moduleUnderTest.exports
);
const { useLocalize, useTranslator, useLocalizor, useLocalizeOrDefault, LocalizeContextProvider } = moduleUnderTest.exports;

test("translators are scoped to their providers", () => {
    assert.ok(LocalizeContextProvider);
    contextValue = (text, domain) => `${domain}:${text}`;
    assert.equal(useTranslator()("Settings", "markdown-block-editor"), "markdown-block-editor:Settings");
    contextValue = text => `other:${text}`;
    assert.equal(useTranslator()("Settings"), "other:Settings");
    assert.equal(useLocalize, useTranslator);
    assert.equal(useLocalizor, useTranslator);
});

test("missing provider reports the configuration error", () => {
    contextValue = null;
    assert.throws(() => useTranslator(), /LocalizeContextProvider/);
    assert.equal(useLocalizeOrDefault()("Loading"), "Loading");
});

test("extension contexts expose the provider's translator", () => {
    const source = readFileSync(path.join(__dirname, "../hooks.ts"), "utf8");
    const code = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS }
    }).outputText;
    const moduleUnderTest = { exports: {} };
    const contexts = {
        "./context/markdown-token-context": { useMarkdownTokenContext: () => ({}) },
        "./context/markdown-core-context": { useMarkdownCoreContext: () => ({}) },
        "./context/markdown-editor-state-context": { useMarkdownEditorStateContext: () => ({}) },
        "./context/markdown-editor-attribute-context": { useMarkdownEditorAttributeContext: () => ({}) },
        "./context/localize-context": { useLocalize },
        "@kurage/markdown-core": {},
        react: { useMemo: callback => callback() }
    };
    new Function("require", "module", "exports", code)(
        name => contexts[name] ?? require(name), moduleUnderTest, moduleUnderTest.exports
    );
    contextValue = (text, domain) => `${domain}:${text}`;
    const extensionContexts = moduleUnderTest.exports.useExtensionContexts();
    assert.equal(extensionContexts.localize("Settings", "extension"), "extension:Settings");
});
