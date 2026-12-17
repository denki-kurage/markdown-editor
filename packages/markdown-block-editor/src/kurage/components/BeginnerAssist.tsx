import { useMemo, useEffect, memo } from "@wordpress/element";
import { useMarkdownTokenContext } from "@kurage/markdown-react-editor";
import { useState } from "react";
import * as React from "react";
import { parseSaveMarkdown } from "@kurage/markdown-react-editor";
import { useThemes } from "@kurage/markdown-react-editor";
import { createContext, useContext } from '@wordpress/element';
import { Button, RadioControl, SelectControl, TextareaControl, TextControl } from "@wordpress/components";
import { MarkdownEscapeHelper } from "@kurage/markdown-core/src/commands/MarkdownEscapeHelper";
import { useMarkdownEditorContext, useTranslator } from "@kurage/markdown-react-editor";




interface AssistContextProps
{
    executed: () => void;
}

const Context = createContext<AssistContextProps>(null as any as AssistContextProps);
const { Provider: AssistProvider } = Context;
const useAssistContext = () => useContext<AssistContextProps>(Context);


const HeadingAssist = (props: any) =>
{
    const [text, setText] = useState('');
    const { executed } = useAssistContext();
    const appContext= useMarkdownEditorContext();
    const createeHedding = (level: number) => '#'.repeat(level);
    const insertHedding = (level: number) =>
    {
        const headingSyntax = createeHedding(level) + ' ';
        const pos = appContext.getEditorModel().getCursor();
        if(pos)
        {
            appContext.getEditorModel().replaces([{text: headingSyntax, area: {ePos: pos, sPos: pos }}]);
            executed();
        }
    }

    return (
        <div>
            <div>
                <TextControl value={text} onChange={setText} />
            </div>
            <div>
                {[...Array(6).keys()].map(i => [i + 1, `h${i + 1}`] as [number, React.ElementType]).map(([level, H]) => (
                    <H
                        key={level}
                        className="markdown-block-editor-beginner-assist-item" 
                        onClick={() => insertHedding(level)}
                        style={{
                            display: 'block',
                            padding: '8px 12px',
                            margin: '0.5em 0',
                            backgroundColor: '#f0f6ff',
                            border: '1px solid #0066cc',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                        }}
                        >
                        { createeHedding(level) + text }
                    </H>
                ))}                
            </div>
        </div>
    )
}

const ImageAssist = (props: any) =>
{
    const __ = useTranslator();
    const [isImage, setIsImage] = useState(true);
    const [alt, setAlt] = useState('');
    const [title, setTitle] = useState('');
    const [url, setUrl] = useState('');
    const [text, setText] = useState('');
    const { executed } = useAssistContext();
    const appContext = useMarkdownEditorContext();

    useEffect(() => {
        const [escapedAlt, escapedTitle, escapedUrl] = [
            MarkdownEscapeHelper.escapeKeywords(alt, ['[', ']']),
            MarkdownEscapeHelper.escapeKeywords(title, ['"', "'"]),
            MarkdownEscapeHelper.escapeKeywords(url, ['(', ')'])
        ];
        const imageSyntax = `${isImage ? '!' : ''}[${escapedAlt}](${escapedUrl}${title ? ` "${escapedTitle}"` : ''})`;
        setText(imageSyntax);
    }, [alt, title, url, isImage]);

    const onClick = () =>
    {
        const pos = appContext.getEditorModel().getCursor();
        if(pos)
        {
            appContext.getEditorModel().replaces([{text, area: {ePos: pos, sPos: pos }}]);
            executed();
        }
    }

    return (
        <div>
            <p style={{ fontFamily: 'monospace'}}>{ text }</p>
            <div style={ {padding: 10} }>
                <RadioControl
                    label={__('Type', 'markdown-block-editor')}
                    selected={isImage ? 'image' : 'link'}
                    options={[
                        { label: __('Image', 'markdown-block-editor'), value: 'image' },
                        { label: __('Link', 'markdown-block-editor'), value: 'link' },
                    ]}
                    onChange={(value) => setIsImage(value === 'image')}
                />
            </div>
            <TextControl label={__('alt', 'markdown-block-editor')} value={alt} onChange={setAlt} />
            <TextControl label={__('title', 'markdown-block-editor')} value={title} onChange={setTitle} />
            <TextControl label={__('url', 'markdown-block-editor')} value={url} onChange={setUrl} />

            <Button
                onClick={onClick}
                className="markdown-block-editor-button-vertical"
                variant="primary">{__('Add', 'markdown-block-editor')}</Button>
        </div>
    )
}


const HorizontalRuleAssist = (props: any) =>
{
    const __ = useTranslator();
    const { executed } = useAssistContext();
    const appContext = useMarkdownEditorContext();

    const onClick = () =>
    {
        const pos = appContext.getEditorModel().getCursor();
        if(pos)
        {
            appContext.getEditorModel().replaces([{text: '---\n', area: {ePos: pos, sPos: pos }}]);
            executed();
        }
    }

    return (
        <div>
            <Button
                variant="primary"
                className="markdown-block-editor-button-vertical"
                onClick={onClick}
                >{__('Insert Horizontal Rule', 'markdown-block-editor')}</Button>
        </div>
    )
}

const ListAssist = (props: any) =>
{
    const __ = useTranslator();
    const [isNumbered, setIsNumbered] = useState(false);
    const [length, setLength] = useState<any>('3');
    const appContext = useMarkdownEditorContext();
    const { executed } = useAssistContext();

    const onClick = () =>
    {
        const pos = appContext.getEditorModel().getCursor();
        if(pos)
        {
            const listSyntax = Array.from({ length: parseInt(length) }, (_, i) => `${isNumbered ? `${i + 1}.` : '-'} Item ${i + 1}`).join('\n') + '\n';
            appContext.getEditorModel().replaces([{text: listSyntax, area: {ePos: pos, sPos: pos }}]);
            executed();
        }
    }

    return (
        <div>
            <div>
                <RadioControl
                    label={__('Type', 'markdown-block-editor')}
                    selected={isNumbered ? 'numbered' : 'bulleted'}
                    options={[
                        { label: __('Bulleted List', 'markdown-block-editor'), value: 'bulleted' },
                        { label: __('Numbered List', 'markdown-block-editor'), value: 'numbered' },
                    ]}
                    onChange={(value) => setIsNumbered(value === 'numbered')}
                />
            </div>
            <SelectControl
                label={__('Length', 'markdown-block-editor')}
                multiple={false}
                value={length}
                options={[
                    { label: __('1 item', 'markdown-block-editor'), value: '1' },
                    { label: __('2 items', 'markdown-block-editor'), value: '2' },
                    { label: __('3 items', 'markdown-block-editor'), value: '3' },
                    { label: __('4 items', 'markdown-block-editor'), value: '4' },
                    { label: __('5 items', 'markdown-block-editor'), value: '5' },
                    { label: __('6 items', 'markdown-block-editor'), value: '6' },
                    { label: __('7 items', 'markdown-block-editor'), value: '7' },
                    { label: __('8 items', 'markdown-block-editor'), value: '8' },
                    { label: __('9 items', 'markdown-block-editor'), value: '9' },
                    { label: __('10 items', 'markdown-block-editor'), value: '10' },
                ]}
                onChange={setLength}
            />
            <Button
                variant="primary"
                className="markdown-block-editor-button-vertical"
                onClick={onClick}
                >{__('Insert List', 'markdown-block-editor')}</Button>
        </div>
    )
}

const TableAssist = (props: any) =>
{
    const __ = useTranslator();
    const [headers, setHeaders] = useState('');
    const [rows, setRows] = useState<any>('3');
    const appContext = useMarkdownEditorContext();
    const { executed } = useAssistContext();

    const onClick = () =>
    {
        const pos = appContext.getEditorModel().getCursor();
        if(pos)
        {
            const headerCells = headers.split(',').map(h => h.trim());
            const headerSyntax = `| ${headerCells.join(' | ')} |\n| ${headerCells.map(() => '---').join(' | ')} |\n`;
            const rowSyntax = Array.from({ length: parseInt(rows) }, () => `| ${headerCells.map(() => '   ').join(' | ')} |\n`).join('');
            const tableSyntax = headerSyntax + rowSyntax;
            appContext.getEditorModel().replaces([{text: tableSyntax, area: {ePos: pos, sPos: pos }}]);
            executed();
        }
    }

    return (
        <div>
            <TextControl
                label={__('Headers (comma separated)', 'markdown-block-editor')}
                value={headers}
                onChange={setHeaders}
            />

            <SelectControl
                label={__('Rows', 'markdown-block-editor')}
                multiple={false}
                value={rows}
                options={[
                    { label: __('1 row', 'markdown-block-editor'), value: '1' },
                    { label: __('2 rows', 'markdown-block-editor'), value: '2' },
                    { label: __('3 rows', 'markdown-block-editor'), value: '3' },
                    { label: __('4 rows', 'markdown-block-editor'), value: '4' },
                    { label: __('5 rows', 'markdown-block-editor'), value: '5' },
                    { label: __('6 rows', 'markdown-block-editor'), value: '6' },
                    { label: __('7 rows', 'markdown-block-editor'), value: '7' },
                    { label: __('8 rows', 'markdown-block-editor'), value: '8' },
                    { label: __('9 rows', 'markdown-block-editor'), value: '9' },
                    { label: __('10 rows', 'markdown-block-editor'), value: '10' },
                ]}
                onChange={setRows}
            />
            <Button
                variant="primary"
                className="markdown-block-editor-button-vertical"
                onClick={onClick}
                >{__('Insert Table', 'markdown-block-editor')}</Button>
        </div>
    )
}

const BlockquotesAssist = (props: any) =>
{
    const __ = useTranslator();
    const [text, setText] = useState('');
    const appContext = useMarkdownEditorContext();
    const { executed } = useAssistContext();

    const onClick = () =>
    {
        const pos = appContext.getEditorModel().getCursor();
        if(pos)
        {
            const blockquoteSyntax = text.split('\n').map(line => `> ${line}`).join('\n') + '\n';
            appContext.getEditorModel().replaces([{text: blockquoteSyntax, area: {ePos: pos, sPos: pos }}]);
            executed();
        }
    }
    
    return (
        <div>
            <TextareaControl
                label={__('Blockquote Text', 'markdown-block-editor')}
                rows={6}
                value={text}
                onChange={setText}
            />

            <Button
                variant="primary"
                className="markdown-block-editor-button-vertical"
                onClick={onClick}
                >{__('Insert Blockquote', 'markdown-block-editor')}</Button>
        </div>
    )
}

const DecorateAssist = (props: any) =>
{
    const __ = useTranslator();
    const [text, setText] = useState('');
    const appContext = useMarkdownEditorContext();
    const { executed } = useAssistContext();

    const items = [
        { label: __('Bold', 'markdown-block-editor'), value: 'bold', syntax: '**' },
        { label: __('Italic', 'markdown-block-editor'), value: 'italic', syntax: '*' },
        { label: __('Strikethrough', 'markdown-block-editor'), value: 'strikethrough', syntax: '~~' },
    ]

    const onClick = (item: any) =>
    {
        const pos = appContext.getEditorModel().getCursor();
        if(pos)
        {
            const decoratedSyntax = `${item.syntax}${text}${item.syntax}\n`;
            appContext.getEditorModel().replaces([{text: decoratedSyntax, area: {ePos: pos, sPos: pos }}]);
            executed();
        }
    }
    
    return (
        <div>
            <TextControl
                label={__('Text to Decorate', 'markdown-block-editor')}
                value={text}
                onChange={setText}
            />

            <table width="100%" style={{ marginTop: '10px', borderCollapse: 'collapse' }}>
                <thead>
                    <tr>
                        <td>{__('Insert', 'markdown-block-editor')}</td>
                        <td>{__('Syntax', 'markdown-block-editor')}</td>
                        <td>{__('Preview', 'markdown-block-editor')}</td>
                    </tr>
                </thead>
                <tbody>
                    { items.map(item => (
                        <tr key={item.value}>
                            <td>
                                <Button
                                    variant="primary"
                                    className="markdown-block-editor-button-vertical"
                                    onClick={() => onClick(item)}
                                    >{ item.label }</Button>
                            </td>
                            <td><code>{ `${item.syntax}Text${item.syntax}` }</code></td>
                            <td style={{ maxWidth: '200px', overflow: 'hidden' }}>
                                <span style={{
                                    fontWeight: item.value === 'bold' ? 'bold' : 'normal',
                                    fontStyle: item.value === 'italic' ? 'italic' : 'normal',
                                    textDecoration: item.value === 'strikethrough' ? 'line-through' : 'none'
                                }}>{ text || __('Text', 'markdown-block-editor') }</span>
                            </td>
                        </tr>
                    )) }
                </tbody>
            </table>


        </div>
    )
}






interface TabItem
{
    name: string;
    title: string;
    description: JSX.Element;
    exampleCode: string;
    component: (props: any) =>JSX.Element;
}

const createTabItems = (__: (text: string, domain?: string) => string): TabItem[] => [
    {
        name: 'heading',
        title: __('Heading', 'markdown-block-editor'),
        description: <span>{__('Create a heading', 'markdown-block-editor')}</span>,
        exampleCode: `
# Xxx xxx

xxxxx xxx

## Yyy yyy

yyyy yyy

### Zzz zzz

zzzz zzz
`.trim(),
        component: () => <HeadingAssist />
    },
    {
        name: 'link',
        title: __('Link or Image', 'markdown-block-editor'),
        description: <span>{ __('Insert a link or image', 'markdown-block-editor') }</span>,
        exampleCode: `![Alt text](https://example.com/image.jpg)`,
        component: () => <ImageAssist />
    },
    {
        name: 'hr',
        title: __('Horizontal Rule', 'markdown-block-editor'),
        description: <span>{ __('Add a horizontal rule', 'markdown-block-editor') }</span>,
        exampleCode: `---`,
        component: () => <HorizontalRuleAssist />
    },
    {
        name: 'list',
        title: __('List', 'markdown-block-editor'),
        description: <span>{ __('Create a list', 'markdown-block-editor') }</span>,
        exampleCode: `- Item 1\n- Item 2\n- Item 3`,
        component: () => <ListAssist />
    },
    {
        name: 'table',
        title: __('Table', 'markdown-block-editor'),
        description: <span>{ __('Create a table', 'markdown-block-editor') }</span>,
        exampleCode: `| Header 1 | Header 2 |\n|----------|----------|\n| Cell 1   | Cell 2   |`,
        component: () => <TableAssist />
    },
    {
        name: 'blockquotes',
        title: __('Blockquote', 'markdown-block-editor'),
        description: <span>{ __('Add a blockquote', 'markdown-block-editor') }</span>,
        exampleCode: `> This is a quote`,
        component: () => <BlockquotesAssist />
    },
    {
        name: 'decorate',
        title: __('Decorate', 'markdown-block-editor'),
        description: <span>{ __('Decorate text with bold or italic', 'markdown-block-editor') }</span>,
        exampleCode: `**Bold Text**\n\n*Italic Text*`,
        component: () => <DecorateAssist />
    },
    // -----------------------------------------------
    // { name: 'details', title: 'Details', component: () => <div>details</div> },
]

const TabPanel = ({ onTabChange, activeTabName, tabItems }: { onTabChange: (tabName: string) => void; activeTabName: string; tabItems: TabItem[] }) =>
{
    return (
        <div>
            { tabItems.map(tab => (
                <div key={tab.name} className={`markdown-block-editor-beginner-assist-tab-item ${activeTabName === tab.name ? 'active' : ''}`} onClick={() => onTabChange(tab.name)} style={{
                    padding: '12px',
                    cursor: 'pointer',
                    borderLeft: activeTabName === tab.name ? '4px solid #0066cc' : '4px solid transparent',
                    backgroundColor: activeTabName === tab.name ? '#f0f6ff' : 'transparent',
                    transition: 'all 0.2s ease'
                }}>
                    <h4 style={{ margin: '0', color: activeTabName === tab.name ? '#0066cc' : '#333' }}>{ tab.title }</h4>
                </div>
            )) }
        </div>
    )
}



export const BeginnerAssist = ({ close }: { close: () => void }) =>
{
    const __ = useTranslator();
    const tabItems = useMemo(() => createTabItems(__), [__]);
    const { onEdits, getSingleText } = useMarkdownTokenContext();
    const text = getSingleText() || '';
    const [tabName, setTabName] = useState<string>('heading');

    const activeTab = useMemo(() => tabItems.find(t => t.name === tabName), [tabItems, tabName]);

    const ctx: AssistContextProps =
    {
        executed: () => { close() }
    }

    return (
        <div style={{ display: 'flex', height: '50vh' }}>
            <div style={{ width: '200px', borderRight: '1px solid #ccc', overflowY: 'auto' }}>
                <TabPanel onTabChange={setTabName} activeTabName={tabName} tabItems={tabItems} />
            </div>
            <div style={{ width: '30vw', overflowY: 'auto' }}>
                <AssistProvider value={ctx}>
                    { activeTab && <AssistPanel tabItem={activeTab} />}
                </AssistProvider>
            </div>
        </div>
    )
}

const AssistPanel = memo(({tabItem}: {tabItem: TabItem}) =>
{
    const [showHelp, setShowHelp] = useState(false);
    const ActiveComponent = tabItem.component;

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div style={{ flex: '0 0 auto', minHeight: '100px', maxHeight: '200px', overflowY: 'auto' }}>
            <AssistDescription tabItem={tabItem} showHelp={showHelp} changeShowHelp={setShowHelp} />
            </div>
            <div style={{ flex: '1 1 0', overflowY: 'auto', position: 'relative' }}>
            <div style={{ padding: 10 }}>
                <ActiveComponent />
            </div>
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                zIndex: 10,
                boxShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
                overflowY: 'auto',
                display: showHelp ? 'block' : 'none',
                pointerEvents: showHelp ? 'auto' : 'none'
            }}>
                <HelpView tabItem={tabItem} />
            </div>
            </div>
        </div>
    )
});

const AssistDescription = ({tabItem, showHelp, changeShowHelp}: {tabItem: TabItem, showHelp: boolean, changeShowHelp: (show: boolean) => void}) =>
{
    return (
        <div>
            <div style={{ flex: '0 0 20%', overflow: 'auto', borderBottom: '1px solid #ccc', padding: '10px' }}>
            <p>{tabItem.description}</p>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <div style={{ flex: 1 }}>
            <span>{tabItem.title}</span>
            </div>
            <div style={{ textAlign: 'right', minWidth: '60px' }}>
            <button
            onClick={() => changeShowHelp(!showHelp)}
            style={{
            padding: '6px 12px',
            cursor: 'pointer',
            backgroundColor: 'transparent',
            border: 'none',
            position: 'relative',
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            boxShadow: '0 2px 5px rgba(0, 0, 0, 0.2)',
            outline: 'none',
            transition: 'transform 0.3s ease'
            }}>
            {showHelp ? (
              <span style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: '24px',
            color: '#0066cc',
            width: '20px',
            height: '20px'
              }}>
            <span style={{ position: 'absolute', width: '100%', height: '2px', backgroundColor: '#0066cc', top: '50%', left: 0, transform: 'rotate(45deg)' }}></span>
            <span style={{ position: 'absolute', width: '100%', height: '2px', backgroundColor: '#0066cc', top: '50%', left: 0, transform: 'rotate(-45deg)' }}></span>
              </span>
            ) : (
              <span style={{
            textAlign: 'center',
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: '20px',
            color: '#0066cc'
              }}>?</span>
            )}
            </button>
            </div>
            </div>
            </div>
        </div>
    )
}

const HelpView = memo(({tabItem}: {tabItem: TabItem}) =>
{
    const { prismPath, frontPath } = useThemes();
    const html = parseSaveMarkdown(tabItem.exampleCode);

    const codeRef = React.useRef<HTMLIFrameElement>(null);
    const previewRef = React.useRef<HTMLIFrameElement>(null);

    const getDocuments = () =>
    {
        const codeDoc = codeRef.current?.contentDocument;
        const previewDoc = previewRef.current?.contentDocument;
        return { code: codeDoc, preview: previewDoc };
    }
    
    
    useEffect(() => {
        const { code } = getDocuments();

        if(code)
        {
            code.body.style.margin = '0';
            code.body.style.overflow = 'hidden';
            if(prismPath)
            {
                const link = code.createElement('link');
                link.rel = 'stylesheet';
                link.href = `${prismPath}.css`;
                code.head.innerHTML = '';
                code.head.appendChild(link);

                // @ts-ignore
                window?.Prism?.highlightAllUnder(code);
            }
        }

    }, [codeRef.current, prismPath]);

    useEffect(() => {
        const { preview } = getDocuments();

        if(preview)
        {
            preview.body.style.margin = '8px';
            if(frontPath)
            {
                const link = preview.createElement('link');
                link.rel = 'stylesheet';
                link.href = frontPath;
                preview.head.innerHTML = '';
                preview.head.appendChild(link);
            }
        }

    }, [frontPath, previewRef.current]);

    useEffect(() => {
        const { code, preview } = getDocuments();
        
        if(code)
        {
            code.body.innerHTML = `<pre style="margin: 0; height: calc(100% - 20px); padding: 10px; border-width: 0;"><code class="language-markdown">${tabItem.exampleCode}</code></pre>`;
            // @ts-ignore
            window?.Prism?.highlightAllUnder(code);
        }
        if(preview)
        {
            preview.body.innerHTML = `<div class="markdown-content-style">${html}</div>`;
        }

    }, [tabItem.exampleCode, html ])


    return (
        <div style={{ height: '100%', backgroundColor: 'white', display: 'flex', flexDirection: 'column', gap: '0px' }}>
            <iframe ref={codeRef} style={{ width: '100%', height: '50%' }}></iframe>
            <iframe ref={previewRef} style={{ width: '100%', height: '50%' }}></iframe>
        </div>
    )
});