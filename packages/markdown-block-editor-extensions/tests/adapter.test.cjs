const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { createRequire } = require("node:module");
const editorRequire = createRequire(path.join(__dirname, "../../markdown-react-editor/package.json"));
const ts = editorRequire("typescript");

test("the extension delegates to the host adapter and adds its components", () => {
    const source = readFileSync(path.join(__dirname, "../src/index.tsx"), "utf8");
    const code = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020 }
    }).outputText;
    const filters = {};
    const extensionSettings = () => {};
    const tokenExplorer = () => {};
    const listItemEditor = () => {};
    const dependencies = {
        "@wordpress/hooks": { addFilter: (name, namespace, callback) => { filters[name] = callback; } },
        "react/jsx-runtime": { jsx: (type, props) => ({ type, props }) },
        "@kurage/markdown-core-extensions": { ExMarkdownCore: class {} },
        "./token-explorer": { default: tokenExplorer },
        "./token-editors": { ListItemEditor: listItemEditor },
        "./ExtensionSettings": { ExtensionSettings: extensionSettings },
        "./style.scss": {},
        "./token-viewer.scss": {}
    };
    const moduleUnderTest = { exports: {} };
    new Function("require", "module", "exports", code)(
        name => dependencies[name] ?? require(name), moduleUnderTest, moduleUnderTest.exports
    );

    const settings = [() => {}];
    const extensions = [{ type: "original" }];
    const tokens = [{ type: "text" }];
    const viewer = () => {};
    const editor = () => {};
    const command = {};
    const contexts = {};
    const translator = text => text;
    const host = {
        getFormTemplates: () => ({ ExtensionSettingComponents: settings }),
        getExtensionComponents: () => extensions,
        getTokenEditorComponents: () => tokens,
        getToolbarRootCommandItem: () => command,
        getViewerComponent: component => component ?? viewer,
        getEditorComponent: component => component ?? editor
    };
    const services = { createComponentAdapter: value => { assert.equal(value, translator); return host; } };
    const adapter = filters.markdown_block_editor_context_services(services).createComponentAdapter(translator);

    assert.deepEqual(adapter.getFormTemplates(contexts).ExtensionSettingComponents, [...settings, extensionSettings]);
    assert.deepEqual(adapter.getExtensionComponents(contexts), [...extensions, { type: "", label: "Token Explorer", component: tokenExplorer }]);
    assert.deepEqual(adapter.getTokenEditorComponents(contexts), [...tokens, { type: "listItem", label: "List Item", component: listItemEditor }]);
    assert.equal(settings.length, 1);
    assert.equal(extensions.length, 1);
    assert.equal(tokens.length, 1);
    assert.equal(adapter.getToolbarRootCommandItem(contexts), command);
    assert.equal(adapter.getEditorComponent(), editor);
    const rendered = adapter.getViewerComponent()({ markdown: "text", setWindow: () => {} });
    assert.equal(rendered.type, viewer);
    assert.equal(rendered.props.markdown, "text");
    assert.equal(typeof rendered.props.callbacks.onDomChanged, "function");
});

test("extension settings use the host translator", () => {
    const source = readFileSync(path.join(__dirname, "../src/ExtensionSettings.tsx"), "utf8");
    const code = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020 }
    }).outputText;
    const jsx = { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }), Fragment: Symbol("Fragment") };
    const dependencies = {
        "react/jsx-runtime": jsx,
        "@wordpress/components": { CheckboxControl: () => {} },
        "@kurage/markdown-core-extensions": {
            BaseConfiguration: class { constructor(helper) { this.helper = helper; } },
            ExtensionConfigStorageHelper: class { getEnabledTokenExplorer() { return false; } }
        }
    };
    const moduleUnderTest = { exports: {} };
    new Function("require", "module", "exports", code)(
        name => dependencies[name] ?? require(name), moduleUnderTest, moduleUnderTest.exports
    );
    const configuration = { getValue: () => false };
    const component = moduleUnderTest.exports.ExtensionSettings({ extensionContexts: {
        coreContext: { configurationStorage: {}, coreSession: { markdownCore: { configurations: { autoFormatter: configuration, decorator: configuration } } } },
        localize: (text, domain) => `${domain}:${text}`
    } });
    const children = component.props.children;
    assert.equal(children[0].props.children, "markdown-block-editor-extensions:Extension Settings");
    assert.equal(children[1].props.label, "markdown-block-editor-extensions:Enabled Token Explorer");
    assert.equal(children[2].props.label, "markdown-block-editor-extensions:Enabled Auto Table Formatter");
    assert.equal(children[3].props.label, "markdown-block-editor-extensions:Enabled Table Decoration");
});