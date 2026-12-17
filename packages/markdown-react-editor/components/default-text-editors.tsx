import { useState } from "react";
import { TokenEditorComponentItem, TokenEditorProps } from "../IMarkdownEditorComponentAdapter";
import { sortedCodeLanguages } from "../CodeLanguages";
import { MarkdownParser } from "@kurage/markdown-core/src/MarkdownParser";
import { IToken } from "@kurage/markdown-core/src/IToken";
import { useLocalize } from "../context/localize-context";
import type { Translate } from "../context/localize-context";

const TextTokenEditor = ({ token, contexts }: TokenEditorProps) => {
    const __ = useLocalize();
    const [value, setValue] = useState(() => contexts.tokenContext.getSingleText() ?? "");
    const { start, end } = token.getPosition();
    return <div className="token-editor">
        <label>{__('Text', 'markdown-block-editor')}<textarea rows={3} value={value} onChange={event => setValue(event.target.value)} /></label>
        <button type="button" onClick={() => contexts.tokenContext.onEdits([[value, start, end]])}>{__('Update text', 'markdown-block-editor')}</button>
    </div>;
};

const HeadingTokenEditor = ({ token, contexts }: TokenEditorProps) => {
    const __ = useLocalize();
    const text = contexts.tokenContext.getSingleText() ?? "";
    const match = /^ {0,3}(#{1,6})(?=[ \t]|$)/.exec(text);
    if (!match) return <p>{__('This heading syntax cannot be edited.', 'markdown-block-editor')}</p>;
    const { start, end } = token.getPosition();
    function replaceHeadingLevel(text: string, arg1: number) {
        throw new Error("Function not implemented.");
    }

    return <div className="token-editor"><label>{__('Heading level', 'markdown-block-editor')}
        <select value={match[1].length} onChange={event => {
            const updated = replaceHeadingLevel(text, Number(event.target.value));
            if (updated !== undefined) contexts.tokenContext.onEdits([[updated, start, end]]);
        }}>
            {[1, 2, 3, 4, 5, 6].map(level => <option key={level} value={level}>{level}</option>)}
        </select>
    </label></div>;
};

const CodeTokenEditor = ({ token, contexts }: TokenEditorProps) => {
    const __ = useLocalize();
    const text = contexts.tokenContext.getSingleText() ?? "";
    const fence = codeFenceInfo(text);
    if (!fence) return <p>{__('Only fenced code blocks can be edited.', 'markdown-block-editor')}</p>;
    const core = contexts.coreContext.coreSession?.markdownCore;
    const languages = sortedCodeLanguages(core?.getConfigurationHelper().getRecentCodeLanguages() ?? []);
    const { start, end } = token.getPosition();
    const isKnown = languages.some(language => language.name === fence.language);
    return <div className="token-editor"><label>{__('Language', 'markdown-block-editor')}
        <select value={fence.language} onChange={event => {
            const language = event.target.value;
            contexts.tokenContext.onEdits([[fence.replace(language), start, end]]);
            core?.getConfigurationHelper().updateRecentCodeLanguage(language);
        }}>
            <option value="">{__('Auto', 'markdown-block-editor')}</option>
            {!isKnown && fence.language && <option value={fence.language}>{fence.language}</option>}
            {languages.map(language => <option key={language.name} value={language.name}>{language.name} ({language.label})</option>)}
        </select>
    </label></div>;
};

const TableTokenEditor = ({ token, contexts }: TokenEditorProps) => {
    const __ = useLocalize();
    const [error, setError] = useState("");
    let table: IToken | undefined = token;
    while (table && table.getType() !== "table") table = table.getParent();
    const editor = contexts.coreContext.coreSession?.editorContext;
    return <div className="token-editor">{error && <p role="alert">{error}</p>}<button type="button" disabled={!table || !editor} onClick={() => {
        if (!table || !editor) return;
        const { start, end } = table.getPosition();
        const text = editor.getEditorModel().getText(undefined).slice(start, end);
        const formatted = MarkdownParser.formatTable(text, editor.getStringCounter());
        if (formatted === null) {
            setError(__('Could not format the table.', 'markdown-block-editor'));
            return;
        }
        setError("");
        contexts.tokenContext.onEdits([[formatted, start, end]]);
    }}>{__('Format table', 'markdown-block-editor')}</button></div>;
};

const ResourceTokenEditor = ({ token, contexts }: TokenEditorProps) => {
    const __ = useLocalize();
    const image = token.getType() === "image";
    const parsed = parseResource(contexts.tokenContext.getSingleText() ?? "", image);
    const [fields, setFields] = useState(() => parsed);
    const [error, setError] = useState("");
    if (!fields) return <p>{__('This link or image syntax cannot be edited.', 'markdown-block-editor')}</p>;
    const { start, end } = token.getPosition();
    function formatResource(fields: any, image: boolean) {
        throw new Error("Function not implemented.");
    }

    return <div className="token-editor">
        <label>{image ? __('Alternative text', 'markdown-block-editor') : __('Link text', 'markdown-block-editor')}
            <input value={fields.text} onChange={event => setFields({ ...fields, text: event.target.value })} />
        </label>
        <label>{__('URL', 'markdown-block-editor')}<input value={fields.url} onChange={event => setFields({ ...fields, url: event.target.value })} /></label>
        <label>{__('Title', 'markdown-block-editor')}<input value={fields.title} onChange={event => setFields({ ...fields, title: event.target.value })} /></label>
        {error && <p role="alert">{error}</p>}
        <button type="button" onClick={() => {
            const updated = formatResource(fields, image);
            if (updated === undefined) {
                setError(__('The input contains unsupported characters or the URL is empty.', 'markdown-block-editor'));
                return;
            }
            setError("");
            contexts.tokenContext.onEdits([[updated, start, end]]);
        }}>{__('Update', 'markdown-block-editor')}</button>
    </div>;
};

export const createTokenEditorItems = (__: Translate): TokenEditorComponentItem[] => [
    { type: "text", label: __('Text', 'markdown-block-editor'), component: TextTokenEditor },
    { type: "heading", label: __('Heading', 'markdown-block-editor'), component: HeadingTokenEditor },
    { type: "code", label: __('Code', 'markdown-block-editor'), component: CodeTokenEditor },
    { type: "table", label: __('Table', 'markdown-block-editor'), component: TableTokenEditor },
    { type: "tableRow", label: __('Table', 'markdown-block-editor'), component: TableTokenEditor },
    { type: "tableCell", label: __('Table', 'markdown-block-editor'), component: TableTokenEditor },
    { type: "link", label: __('Link', 'markdown-block-editor'), component: ResourceTokenEditor },
    { type: "image", label: __('Image', 'markdown-block-editor'), component: ResourceTokenEditor }
];
export const tokenEditorItems = createTokenEditorItems(text => text);







export function replaceHeadingLevel(text: string, level: number): string | undefined {
    if (!Number.isInteger(level) || level < 1 || level > 6) return undefined;
    const match = /^( {0,3})#{1,6}(?=[ \t]|$)/.exec(text);
    return match ? "#".repeat(level).padStart(match[1].length + level, " ") + text.slice(match[0].length) : undefined;
}

export function codeFenceInfo(text: string): { language: string; replace: (language: string) => string } | undefined {
    const match = /^( {0,3}(?:`{3,}|~{3,}))([ \t]*)([^\s`~]*)([^\r\n]*)(\r?\n|$)/.exec(text);
    if (!match) return undefined;
    const [, fence, spacing, language, rest, newline] = match;
    return {
        language,
        replace: next => fence + spacing + next + rest + newline + text.slice(match[0].length)
    };
}

export type ResourceFields = { text: string; url: string; title: string };

export function parseResource(text: string, image: boolean): ResourceFields | undefined {
    const match = /^(!?)\[([^\[\]\\]*)\]\(([^()\s\\]+)(?: "([^"\\]*)")?\)$/.exec(text);
    if (!match || (match[1] === "!") !== image) return undefined;
    return { text: match[2], url: match[3], title: match[4] ?? "" };
}

export function formatResource(fields: ResourceFields, image: boolean): string | undefined {
    if (/[\[\]\\\r\n]/.test(fields.text) || !fields.url || /[()\s\\]/.test(fields.url) ||
        /["\\\r\n]/.test(fields.title)) return undefined;
    return `${image ? "!" : ""}[${fields.text}](${fields.url}${fields.title ? ` "${fields.title}"` : ""})`;
}









