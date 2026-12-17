import { ReactNode, useEffect, useMemo, useState } from "react";
import { IContextServices, useMarkdownCoreContext, useMarkdownCoreSessionInternal, useMarkdownEditorAttributeContext, useMarkdownEditorComponentAdapter, useMarkdownEditorStateContext } from "../context";
import { useEditorInterlocking } from "./useEditorInterlocking";
import { ISnippet } from "@kurage/markdown-core";
import { MarkdownEditorComponent, MarkdownViewerComponent } from "./EditorType";
import { MarkdownViewer } from "./MarkdownViewer";
import { MonacoEditor } from "./MonacoEditor";

export type SplitPanelProps =
{
    children: ReactNode;
    height?: number | undefined;
}

export const SplitPanel = ({ height, children }: SplitPanelProps) =>
{
    const { editorState, blockEditorProps } = useMarkdownEditorStateContext();
    const { isSelected } = blockEditorProps;

    const isMax = editorState.maximized && isSelected;


    const style = { height: isMax ? '100%' : height ?? '500px' };

    return (
        <div className="markdown-editor markdown-editor-split-panel" style={style}>
            {children}
        </div>
    )
}


type SyncViewerProps =
{
    markdown: string;
    viewerComponent: MarkdownViewerComponent;
}
const SyncroViewer = ({ markdown, viewerComponent: ViewerComponent }: SyncViewerProps) =>
{
	const [win, setWin] = useState<Window|undefined>();
	const { editorContext: appContext, markdownCore: core } = useMarkdownCoreSessionInternal() ?? {};
	
	useEffect(() => {
		if(win && appContext)
		{
			const { dispose, editReveal, viewScroll } = useEditorInterlocking(appContext, win);
			return () => dispose();
		}
	}, [appContext, win]);

	return <ViewerComponent markdown={markdown} setWindow={setWin} />;
}

type EditorComponentPanelProps =
{
    editorComponent: MarkdownEditorComponent;
}
const EditorComponentPanel = ({ editorComponent: EditorComponent }: EditorComponentPanelProps) => 
{
	const { updateEditorContext } = useMarkdownCoreContext();
    /*
	const snippets =  useMemo<ISnippet[]>(() => {
		return core ? applyFilters('markdown_block_editor_custom_snippets', [], core) as ISnippet[] : [];
	}, []);

    const editorStyles: string[] = useMemo(() => applyFilters('markdown_block_editor_editor_styles', []), []) as string[];
    */
   const snippets: ISnippet[] = [];
   const editorStyles: string[] = [];

	return <EditorComponent snippets={snippets} editorStyles={editorStyles} initializedAppContext={updateEditorContext} />;
}


type SplitterProps =
{
    viewMode: 'code' | 'preview' | 'both';
    leftComponent: ReactNode;
    rightComponent: ReactNode;
}
export const Splitter = ({ viewMode, leftComponent, rightComponent }: SplitterProps) =>
{
	const isBoth = viewMode === 'both';
	const both = { width: "50%" };
	const full = { width: "100%" };
	const none = { display: "none" };
	const styles = isBoth ? [both, both] : (viewMode === 'code' ? [full, none] : [none, full]);
	
	return (
		<SplitPanel height={undefined /* editHeightは文字列の可能性もあるため保留 */}>
			<div className="markdown-editor-width-panel" style={styles[0]}>
                {leftComponent}
			</div>
			<div className="markdown-editor-width-panel" style={styles[1]}>
                {rightComponent}
			</div>
		</SplitPanel>
	)
}


export const EditorPage = (_props: { contextServices: IContextServices }) =>
{
    const { markdown } = useMarkdownEditorAttributeContext();
    const adapter = useMarkdownEditorComponentAdapter();
    const { EditorComponent, ViewerComponent } = useMemo(() => {
        const EditorComponent = adapter.getEditorComponent(MonacoEditor);
        const ViewerComponent = adapter.getViewerComponent(MarkdownViewer);
        return { EditorComponent, ViewerComponent };
    }, [adapter]);

    return (
        <Splitter
            viewMode="both"
            leftComponent={<EditorComponentPanel editorComponent={EditorComponent} />}
            rightComponent={<SyncroViewer markdown={markdown} viewerComponent={ViewerComponent} />}
        />
    )
}
