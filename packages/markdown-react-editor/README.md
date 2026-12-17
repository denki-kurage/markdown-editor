# Markdown React Editor

Import the shared editor styles once in the application entry point:

```ts
import "@kurage/markdown-react-editor/editor.css";
```

The package build copies this stylesheet to `dist`. Rebuild the package after
changing the stylesheet or TypeScript source before running an application that
consumes its build output. Monaco's own CSS is loaded separately inside its
Shadow DOM.

Shared layout classes use the `markdown-editor-` prefix. Custom styles or
components using the former `split-panel`, `width-panel`, `command-inspector`,
`scroll-commands-panel`, `scroll-command-item`, or `markdown-content` classes
must use their corresponding `markdown-editor-` prefixed names instead.
The `markdown-content-style` class used by preview themes is unchanged.

`EditorPage` uses the adapter supplied by `ContextProviders`. Its editor and
viewer methods receive the host's default components. Adapters that wrap either
component should render the supplied component rather than importing another
copy: separately bundled copies have different React contexts. The viewer
accepts `callbacks` for preview customization. Custom components in separate
bundles should use their props rather than hooks from another editor copy.

Localization is supplied per editor through `IContextServices.localizedText`.
Components inside `ContextProviders` can obtain it with `useLocalize()`
(`useTranslator()` and `useLocalizor()` remain available as aliases);
non-React code should receive the same function explicitly. The default service
returns the original text. A WordPress host can supply `@wordpress/i18n`'s
`__` implementation without adding a WordPress dependency to this package.
Changing the translator requires replacing the context service value. Text
extraction and loading translation catalogs are the host's responsibility.
The default component adapter receives the translator through
`createComponentAdapter(translate)`. Custom adapters can forward it to
`DefaultMarkdownEditorComponentAdapter` to localize its token editor labels.
