import { Button, SelectControl, TextareaControl, TextControl } from "@wordpress/components"
import { sortedCodeLanguages } from "@kurage/markdown-react-editor"
import { useMemo, useState } from "@wordpress/element"
import { IToken, MarkdownParser } from "@kurage/markdown-core"
import { TokenEditorProps, useTranslator } from "@kurage/markdown-react-editor"


export const TextTokenEditor = ({ token, contexts }: TokenEditorProps) =>
{
    const __ = useTranslator();
    const { tokenContext } = contexts;
    const { start, end } = token.getPosition();
    const [value, setValue] = useState(tokenContext.getSingleText() ?? '');

    const edit = () => tokenContext.onEdits([[value, start, end]]);

    return (
        <div className="text-token-editor">

            <TextareaControl
                label={token.getType()}
                value={value}
                onChange={setValue}
                rows={2}
            />
            <Button value={value} onClick={edit} variant="primary">{__('Text Update', 'markdown-block-editor')}</Button>
        </div>
    )
};


const getTable = (token?: IToken) =>
{
    let current = token;
    do
    {
        if(current?.getType() === 'table')
        {
            return current;
        }
    }
    while(current = current?.getParent()!);
}
export const TableTokenEditor = ({ token, contexts }: TokenEditorProps) =>
{
    const __ = useTranslator();
    const { tokenContext, coreContext } = contexts;
    const { onEdits } = tokenContext;
    const editorContext = coreContext.coreSession?.editorContext;

    const formatTable = () =>
    {
        if(editorContext)
        {
            const table = getTable(tokenContext.singleToken);
            if(table)
            {
                const { start, end } = table.getPosition();
                const tableText = editorContext.getEditorModel().getText(undefined).substring(start, end);
                const fmt = MarkdownParser.formatTable(tableText, editorContext.getStringCounter());
                if(fmt)
                {
                    onEdits([[fmt, start, end]]);
                }
            }
        }
    }

    return (
        <>
            <Button onClick={formatTable} variant="primary">{__('format table', 'markdown-block-editor')}</Button>
        </>
    )
}


const headingItems = [...Array(6).keys()].map(v => v + 1).map(v => ({ value: '#'.repeat(v), label: `${'#'.repeat(v)} ${v}` }))
export const HeadingTokenEditor = ({ token, contexts }: TokenEditorProps) =>
{
    const __ = useTranslator();
    const { tokenContext, coreContext: appContext } = contexts;
    const { onEdits } = tokenContext;
    const text = tokenContext.getSingleText() || '';
    const [, head, headText] = text.match(/^(#+)(.*)/) ?? [, '', '']
    const { start, end } = token.getPosition();

    const changed = (e: string) =>
    {
        onEdits([[`${e}${headText}`, start, end]])
    }

    return (
        <>
            <SelectControl
                label={__('Heading Level', 'markdown-block-editor')}
                options={headingItems}
                value={head}
                onChange={changed} />
        </>
    )
}


export const CodeTokenEditor = ({ token, contexts }: TokenEditorProps) =>
{
    const __ = useTranslator();
    const { tokenContext, coreContext } = contexts;
    const { markdownCore } = coreContext?.coreSession ?? {};
    const { onEdits } = tokenContext;
    const text = tokenContext.getSingleText() || '';
    const [lang, setLang] = useState(/^\s*\`\`\`(\S*)/.exec(text)?.[1] || '');
    const { start, end } = token.getPosition();
    const languages = sortedCodeLanguages(markdownCore?.getConfigurationHelper().getRecentCodeLanguages() ?? []);
    
    const updateRecentCodeLanguage = (lang: string) =>
    {
        markdownCore?.getConfigurationHelper().updateRecentCodeLanguage(lang);
    }

    return (
        <div>
            <SelectControl
                label={__('Language', 'markdown-block-editor')}
                value={lang}
                options={[
                    { label: __('Auto', 'markdown-block-editor'), value: '' },
                    ...languages.map(l => ({ label: `${l.name} (${l.label})`, value: l.name }))
                ]}
                onChange={(value) => {
                    setLang(value);
                    updateRecentCodeLanguage(value);
                    const lines = text.split('\n');
                    if(lines.length > 0)
                    {
                        lines[0] = '```' + value;
                        const newText = lines.join('\n');
                        onEdits([[newText, start, end]]);
                    }
                }}
                />
        </div>
    )
}

export const ResourceTokenEditor = ({ token, contexts }: TokenEditorProps) =>
{
    const __ = useTranslator();
    const { tokenContext } = contexts;
    const { onEdits } = tokenContext;
    const text = tokenContext.getSingleText() || '';

    // TODO: tokenから取得するように変更
    const [, l, u, t] = useMemo(() => text.match(/^\[([^\]]*)\]\(([^ "\)]+)(?: "([^"]*)")?\)/) || [, '', '', '', ''], [text]);

    const [linkText, setLinkText] = useState(l);
    const [url, setUrl] = useState(u);
    const [title, setTitle] = useState(t);

    const { start, end } = token.getPosition();

    const changedLinkText = (e: string) =>
    {
        setLinkText(e)
    }

    const changedUrl = (e: string) =>
    {
        setUrl(e);
    }

    const changedTitle = (e: string) =>
    {
        setTitle(e);
    }

    const update = () =>
    {
        onEdits([[`[${linkText}](${url}${title ? ` "${title}"` : ''})`, start, end]]);
    }


    return (
        <div>
            <TextControl
                label={__('Link Text', 'markdown-block-editor')}
                value={linkText}
                onChange={changedLinkText}
                />
            <TextControl
                label={__('URL', 'markdown-block-editor')}
                value={url}
                onChange={changedUrl}
                />
            <TextControl
                label={__('Title', 'markdown-block-editor')}
                value={title ?? ''}
                onChange={changedTitle}
                />
            
            <Button variant="primary" onClick={() => update()}>{__('Update', 'markdown-block-editor')}</Button>
        </div>
    )
}
