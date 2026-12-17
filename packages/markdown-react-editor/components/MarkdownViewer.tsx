import { MarkdownTokenContextType, useMarkdownTokenContext } from "../context/markdown-token-context";

import { useCallback, useEffect, useRef } from "react";
import { useMarkdownEditorStateContext } from "../context/markdown-editor-state-context";
import { useThemes } from "../hooks";
import { parseEditMarkdown } from "../parser";
import { DefaultLoading } from "./Loading";
import { MarkdownViewerProps } from "./EditorType";
import { IDisposable } from "@kurage/markdown-core/src/component-model/IDisposable";
import { IToken } from "@kurage/markdown-core/src/IToken";

export const getDoms = (iframe: HTMLIFrameElement|undefined|null) =>
{
    const win = iframe?.contentWindow;
    const doc = (iframe?.contentDocument ?? iframe?.contentWindow?.document);
    return { iframe, win, doc };
}

export const createCssLinkElement = (href: string) =>
{
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.type = "text/css";
    link.href = href;
    return link;
}

export const createJsScriptElement = (src: string) =>
{
    const script = document.createElement("script");
    script.type = "text/javascript";
    script.src = src;
    return script;
}

export interface IMarkdownViewerCallbacks
{
    onDomChanged?: (doc: Document, markdown: string, tokenContextCallback: () => MarkdownTokenContextType) => void;
    onHeaderInitialized?: (doc: Document) => void;
    onSingleTokenChanged?: (token: IToken, doc: Document) => IDisposable;
}


export const MarkdownViewer = ({ markdown, setWindow, callbacks }: MarkdownViewerProps) =>
{
    const { isEditing } = useMarkdownEditorStateContext();
    const tokenContext = useMarkdownTokenContext();
    const { singleToken } = tokenContext;
    const { prismPath, adminPath } = useThemes();
    const { onDomChanged, onHeaderInitialized, onSingleTokenChanged } = callbacks ?? {};

    const frameRef = useRef<HTMLIFrameElement>(null);


    const renderHtml = useCallback((markdown: string, iframe?: HTMLIFrameElement) => {
        const parsedCode = parseEditMarkdown(markdown, true);
        const html = `<div class="markdown-content-style">${parsedCode}</div>`;
        const { doc } = getDoms(iframe);

        if(doc)
        {
            doc.body.innerHTML = html;
            
            // @ts-ignore
            window.Prism?.highlightAllUnder(doc);

            // doAction('markdown_block_editor_dom_changed', doc, markdown, () => tokenContext);
            onDomChanged?.(doc, markdown, () => tokenContext);
        }
    
    }, [tokenContext]);

    const reloadHead = useCallback((iframe?: HTMLIFrameElement) => {
        const { doc } = getDoms(iframe);
        if(doc)
        {

            if(prismPath || adminPath)
            {
                doc.head.innerHTML = '';
            }

            if(prismPath)
            {
                //const theme = createCssLinkElement(`${themeUrl}/style.css`);
                //doc.head.appendChild(theme);

                const link = createCssLinkElement(`${prismPath}.css`);
                doc.head.appendChild(link);

                const script = createJsScriptElement(`${prismPath}.js`);

                script.onload = () =>
                {
                    // @ts-ignore
                    window.Prism.highlightAllUnder(doc);
                }
                window.document.head.appendChild(script);
            }

            if(adminPath)
            {
                const link = createCssLinkElement(adminPath);
                doc.head.appendChild(link);
            }
            

            // doAction('markdown_block_editor_header_initalize', doc);
            onHeaderInitialized?.(doc);
        }
    }, [adminPath, prismPath]);



    useEffect(() => {
        if(!isEditing)
        {
            renderHtml(markdown, frameRef.current || undefined);
        }
    }, [isEditing, frameRef.current, markdown]); // added markdown to dependency array

    useEffect(() => {
        reloadHead(frameRef.current || undefined);
    }, [prismPath, adminPath, frameRef.current]); // added frameRef.current to dependency array

    useEffect(() => {
        const { win } = getDoms(frameRef.current);
        if(win)
        {
            setWindow(win);
        }
    }, [frameRef.current]);



    // 選択トークンの位置までスクロールとハイライト
    useEffect(() => {
        if(singleToken && frameRef.current)
        {
            const { doc } = getDoms(frameRef.current);
            if(doc)
            {
                const disposable = onSingleTokenChanged?.(singleToken, doc);
                return () => disposable?.dispose();
            }

            return () => {};            
        }
    }, [singleToken]);

    
    return (
        <div>
            <iframe className='markdown-editor-width-panel' ref={frameRef}></iframe>
            <DefaultLoading isLoading={isEditing} />
        </div>
    )
}
