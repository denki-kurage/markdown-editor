import { IAppContext, ISnippet } from "@kurage/markdown-core";
import type { IMarkdownViewerCallbacks } from "./MarkdownViewer";

export type MarkdownEditorComponentProps =
{
    initializedAppContext: (context?: IAppContext) => void;
    snippets?: ISnippet[];
    editorStyles?: string[];
}

export type MarkdownEditorComponent = (props: MarkdownEditorComponentProps) => JSX.Element;


export interface MarkdownViewerProps
{
    markdown: string;
    setWindow: (win: Window) => void;
    callbacks?: IMarkdownViewerCallbacks;
}

export type MarkdownViewerComponent = (props: MarkdownViewerProps) => JSX.Element;


