const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");

const root = path.join(__dirname, "..");

function loadModule(file, dependencies) {
    const source = fs.readFileSync(path.join(root, file), "utf8");
    const code = ts.transpileModule(source, {
        compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
    }).outputText;
    const exports = {};
    vm.runInNewContext(code, {
        exports,
        require(name) {
            if (!(name in dependencies)) throw new Error(`Unexpected dependency: ${name}`);
            return dependencies[name];
        },
    }, { filename: file });
    return exports;
}

const element = (type, props) => ({ type, props });
const jsxRuntime = { jsx: element, jsxs: element, Fragment: Symbol("Fragment") };
const react = {
    useMemo: fn => fn(),
    useEffect: () => {},
    useState: initial => [initial, () => {}],
};

test("EditorPage uses the provider adapter and host components across bundle boundaries", () => {
    const foreignEditor = () => null;
    const foreignViewer = () => null;
    const hostEditor = () => null;
    const hostViewer = () => null;
    const { MarkdownEditorComponentAdapter } = loadModule("IMarkdownEditorComponentAdapter.tsx", {
        "./components/MarkdownViewer": { MarkdownViewer: foreignViewer },
        "./components/MonacoEditor": { MonacoEditor: foreignEditor },
    });

    let receivedViewer;
    class ExtensionAdapter extends MarkdownEditorComponentAdapter {
        getEditorComponent(editor) {
            return props => element(editor, props);
        }
        getViewerComponent(viewer) {
            receivedViewer = viewer;
            return props => element(viewer, { ...props, callbacks: { onDomChanged: () => {} } });
        }
    }

    const adapter = new ExtensionAdapter();
    const initialized = () => {};
    const context = {
        useMarkdownEditorComponentAdapter: () => adapter,
        useMarkdownEditorAttributeContext: () => ({ markdown: "example" }),
        useMarkdownCoreContext: () => ({ updateEditorContext: initialized }),
        useMarkdownCoreSessionInternal: () => undefined,
    };
    const { EditorPage } = loadModule("components/editor-components.tsx", {
        "react/jsx-runtime": jsxRuntime,
        react,
        "../context": context,
        "./useEditorInterlocking": {},
        "./MarkdownViewer": { MarkdownViewer: hostViewer },
        "./MonacoEditor": { MonacoEditor: hostEditor },
    });
    const page = EditorPage({ contextServices: { createComponentAdapter: () => {
        throw new Error("EditorPage must not create a second adapter");
    } } });
    const editorPanel = page.props.leftComponent;
    const viewerPanel = page.props.rightComponent;
    const editorWrapper = editorPanel.type(editorPanel.props);
    const editor = editorWrapper.type(editorWrapper.props);
    const viewerWrapper = viewerPanel.type(viewerPanel.props);
    const viewer = viewerWrapper.type(viewerWrapper.props);

    assert.equal(editor.type, hostEditor);
    assert.equal(editor.props.initializedAppContext, initialized);
    assert.equal(receivedViewer, hostViewer);
    assert.equal(viewer.type, hostViewer);
    assert.equal(viewer.props.markdown, "example");
    assert.equal(typeof viewer.props.callbacks.onDomChanged, "function");
    assert.equal(new MarkdownEditorComponentAdapter().getEditorComponent(), foreignEditor);
    assert.equal(new MarkdownEditorComponentAdapter().getViewerComponent(), foreignViewer);
});

test("missing core provider reports a context error instead of empty options", () => {
    let value = null;
    const contextModule = loadModule("context/markdown-core-context.tsx", {
        "react/jsx-runtime": jsxRuntime,
        react: { ...react, createContext: () => ({}), useContext: () => value },
    });
    assert.throws(() => contextModule.useMarkdownCoreContext(), /same package instance/);
    assert.throws(() => contextModule.useMarkdownCoreSessionInternal(), /same package instance/);
    value = { settingOptions: { snippets: ["host"] } };
    assert.equal(contextModule.useMarkdownCoreContext().settingOptions, value.settingOptions);
});
