const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const ts = require("typescript");

const root = path.join(__dirname, "..");
const element = (type, props) => ({ type, props });
const jsx = { jsx: element, jsxs: element, Fragment: Symbol("Fragment") };
let translate = text => `translated:${text}`;
const react = { useState: initial => [typeof initial === "function" ? initial() : initial, () => {}] };
const localization = { useLocalize: () => translate };

function load(file, dependencies) {
    const source = readFileSync(path.join(root, file), "utf8");
    const code = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020 },
        fileName: file
    }).outputText;
    const module = { exports: {} };
    new Function("require", "module", "exports", code)(name => {
        if (name === "react/jsx-runtime") return jsx;
        if (name === "react") return react;
        if (name === "../context/localize-context") return localization;
        if (name in dependencies) return dependencies[name];
        throw new Error(`Unexpected dependency: ${name}`);
    }, module, module.exports);
    return module.exports;
}

function textContent(node) {
    if (typeof node === "string" || typeof node === "number") return String(node);
    if (Array.isArray(node)) return node.map(textContent).join("");
    return node && typeof node === "object" ? textContent(node.props?.children) : "";
}

test("forms and token editor labels use the supplied translator", () => {
    translate = (text, domain) => {
        assert.equal(domain, "markdown-block-editor");
        return `translated:${text}`;
    };
    const forms = load("components/DefaultForms.tsx", {});
    const settings = forms.DefaultEditorSettingForm({
        settings: {}, fontFamily: "", fontSize: 14, isLoading: false,
        onFontFamilyChange() {}, onFontSizeChange() {}
    });
    assert.match(textContent(settings), /translated:Settings/);
    assert.match(textContent(settings), /translated:Apply/);
    const panel = forms.DefaultControlPanel({
        viewMode: "both", maximized: false, undo() {}, redo() {},
        openFindDialog() {}, openReplaceDialog() {}, onMaximizeChanged() {}, onPanelChange() {}
    });
    assert.match(textContent(panel), /translated:Undo/);
    assert.match(textContent(panel), /translated:Maximize the editor/);

    const tokens = load("components/default-text-editors.tsx", {
        "../CodeLanguages": { sortedCodeLanguages: () => [] },
        "@kurage/markdown-core/src/MarkdownParser": { MarkdownParser: {} }
    });
    const item = tokens.createTokenEditorItems(translate)[0];
    assert.equal(item.label, "translated:Text");
    const editor = item.component({
        token: { getPosition: () => ({ start: 0, end: 4 }) },
        contexts: { tokenContext: { getSingleText: () => "text", onEdits() {} } }
    });
    assert.match(textContent(editor), /translated:Update text/);
});

test("Monaco completions use the current translator and fixed interpolation keys", () => {
    const providers = [];
    const disposed = [];
    const disposable = () => ({ dispose: () => disposed.push(true) });
    const monaco = {
        Range: class {},
        languages: {
            CompletionItemKind: { Snippet: 1 },
            CompletionItemInsertTextRule: { InsertAsSnippet: 1 },
            registerCompletionItemProvider: (_, provider) => { providers.push(provider); return disposable(); },
            registerSelectionRangeProvider: () => disposable()
        },
        editor: { addEditorAction: () => disposable() }
    };
    const editor = { getValue: () => "", onDidChangeModelContent: disposable };
    const module = load("MonacoEditorContext.ts", {
        "@kurage/markdown-core": { ConfigurationHelper: class { getRecentCodeLanguages() { return []; } } },
        "./CodeLanguages": { sortedCodeLanguages: () => [{ name: "js", label: "JavaScript" }] },
        "eastasianwidth": {}
    });
    let prefix = "first:";
    const model = { getLineContent: () => "2x" };
    const context = new module.MonacoEditorContext(monaco, model, editor, {}, [],
        (text, domain) => {
            assert.equal(domain, "markdown-block-editor");
            return prefix + text;
        });
    const table = providers[0].provideCompletionItems(model, { column: 3, lineNumber: 1 });
    assert.equal(table.suggestions[0].detail, "first:Create a new table.");
    assert.equal(providers[0].provideCompletionItems({}, { column: 3, lineNumber: 1 }).suggestions.length, 0);
    model.getLineContent = () => "```";
    const code = () => providers[1].provideCompletionItems(model, { lineNumber: 1 }, {});
    assert.equal(code().suggestions[0].detail, "first:Insert code block for JavaScript.");
    prefix = "second:";
    assert.equal(code().suggestions[0].detail, "second:Insert code block for JavaScript.");
    context.dispose();
    assert.equal(disposed.length, 7);
});
