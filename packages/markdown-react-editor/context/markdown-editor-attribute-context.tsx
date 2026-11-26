import { createContext, useContext, useMemo } from "react";
import { IContextData, IContextServices, MarkdownDocumentAttributes, MarkdownViewMode } from "./context-service";



/**
 * エディタの永続的な設定や状態を管理するコンテキストです。
 */
export type MarkdownEditorAttributeContextType =
{
    markdown: string;
    editHeight: number | undefined;
    viewMode: MarkdownViewMode;
    updateAttributes: (attrs: Partial<MarkdownDocumentAttributes>) => void;
    onMarkdownChanged: (v: string) => void;
}

const MarkdownEditorAttributeContext = createContext<MarkdownEditorAttributeContextType>({
    markdown: '',
    editHeight: 500,
    viewMode: "both",
    onMarkdownChanged: () => {},
    updateAttributes: () => {}
});

export const useMarkdownEditorAttributeContext = () => useContext(MarkdownEditorAttributeContext);

export type MarkdownEditorAttributeContextProviderProps =
{
    children: React.ReactNode;
    contextServices: IContextServices,
    contextData: IContextData
}
export const MarkdownEditorAttributeContextProvider = ({ children, contextServices, contextData }: MarkdownEditorAttributeContextProviderProps) =>
{
    const { standardizeReturnKey, updateAttributes, parseSaveMarkdown } = contextServices;
	const { viewMode, editHeight, markdown } = contextData.attributes;

	const markdownContextValue = useMemo<MarkdownEditorAttributeContextType>(() => {

		return {
            markdown: standardizeReturnKey(markdown),
            viewMode,
            editHeight,
            updateAttributes,
			onMarkdownChanged: (markdown: string) =>
			{
				const m = standardizeReturnKey(markdown);
                const html = parseSaveMarkdown(m);
				updateAttributes({ markdown: m, html })
			},
		}
	}, [viewMode, editHeight, markdown]);

    return (
        <MarkdownEditorAttributeContext.Provider value={markdownContextValue}>
            { children }
        </MarkdownEditorAttributeContext.Provider>
    );

}
