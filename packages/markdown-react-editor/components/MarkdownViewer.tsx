import { useMarkdownTokenContext } from "../context/markdown-token-context";

import { useCallback, useEffect, useRef } from "react";
import { useMarkdownEditorStateContext } from "../context/markdown-editor-state-context";
import { useThemes } from "../hooks";
import { parseEditMarkdown } from "../parser";
import { DefaultLoading } from "./Loading";
import { MarkdownViewerProps } from "./EditorType";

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

export const MarkdownViewer = ({ markdown, setWindow }: MarkdownViewerProps) =>
{
    const { isEditing } = useMarkdownEditorStateContext();
    const tokenContext = useMarkdownTokenContext();
    const { prismPath, adminPath } = useThemes();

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
    
    return (
        <div>
            <iframe className='width-panel' ref={frameRef}></iframe>
            <DefaultLoading isLoading={isEditing} />
        </div>
    )
}

