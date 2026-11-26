import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { EventUpdateManager } from "@kurage/markdown-core";
import { IMarkdownBlockEditorState } from "../type";
import { useMarkdownEditorAttributeContext } from "./markdown-editor-attribute-context";
import { useMarkdownCoreContext } from "./markdown-core-context";
import { IContextData, IContextServices } from "./context-service";


/**
 * エディタの一時的な設定や状態を管理するコンテキストです。
 */
export type MarkdownEditorStateContextType =
{
    blockEditorProps: any;
    clientId: string;
    editorState: IMarkdownBlockEditorState;

    /**
     * エディタの入力中、常にビューのレンダリングやトークンの解析を行うには負担がかかりすぎます。
     * 実際の入力とは同期せず、これらの処理を遅延させることで負荷を軽減します。
     * 入力中は真となり、ビューのレンダリングやトークンエクスプローラをロックするために使用します。
     */
    isEditing: boolean;
    setEditorState: (editorState: Partial<IMarkdownBlockEditorState>) => void;
}


const MarkdownEditorStateContext = createContext<MarkdownEditorStateContextType>({} as any);

export const useMarkdownEditorStateContext = () => useContext(MarkdownEditorStateContext);



export type MarkdownEditorStateContextProviderProps =
{
    children: React.ReactNode;
    contextServices: IContextServices;
    clientId: string;
    blockEditorProps: any;
}
export const MarkdownEditorStateContextProvider = ({
    children,
    clientId,
    blockEditorProps
}: MarkdownEditorStateContextProviderProps) =>
{
    const { markdown } = useMarkdownEditorAttributeContext();
    const { settings } = useMarkdownCoreContext();
    const [isEditing, setIsEditing] = useState(false);
    const previewInterval = settings.previewInterval ?? 1000;

    const [editorState, setEditorState] = useState(createInitialEditorState());

    const updater = useMemo<EventUpdateManager>(() => {
        const updater = new EventUpdateManager(previewInterval);
        updater.updated.push(() => setIsEditing(false));
        updater.lazyUpdate();
        return updater;
    }, [previewInterval]);

    useEffect(() => {
        return () => updater.dispose();
    }, [updater]);


    useEffect(() => {
        updater.lazyUpdate();
        setIsEditing(true);
    }, [markdown, updater]);

    /**
     * blockEditorPropsが含まれてるためメモ化はしない。
     */
    const ctx = {
        blockEditorProps,
        clientId,
        editorState,
        isEditing,
        setEditorState: (es: Partial<IMarkdownBlockEditorState>) => setEditorState(prev => ({ ...prev, ...es }))
    };

    return <MarkdownEditorStateContext.Provider value={ctx}>{children}</MarkdownEditorStateContext.Provider>;
}





const createInitialEditorState = (): IMarkdownBlockEditorState => ({
    extensionsData: {},
    enabledSelectionsFilter: false,
    enabledSelectionsFilterFillMode: false,
    beginnerAssistOpened: false,
    selections: [],
    tokenTypes: [],
    maximized: false
});

