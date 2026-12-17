import { ICommandItem } from '@kurage/markdown-core';
import { LoadingPanel, MarkdownCommandType, useMarkdownEditorStateContext } from '@kurage/markdown-react-editor'
import { useExtensionContexts } from "@kurage/markdown-react-editor";
import { useMarkdownEditorComponentAdapter } from "@kurage/markdown-react-editor";
import { filterTokenEditorComponents } from "@kurage/markdown-react-editor";
import { ReactNode, useEffect, useMemo, useRef } from 'react';

const iconDisabled = '.components-button[aria-disabled=true]{ opacity: 0.3; }';

export const useTokenEditors = () =>
{
    const contexts = useExtensionContexts();
    const { editorStateContext, tokenContext } = contexts;
    const { singleToken } = tokenContext;
    const { isEditing } = editorStateContext;
    const componentAdapter = useMarkdownEditorComponentAdapter();
    const adapter = useMarkdownEditorComponentAdapter();
    const { PanelComponent } = adapter.getFormTemplates(contexts);

    /**
     * ＊重要。
     * 複合コンテキストをキャッシュしないと性能の低下を引き起こす。
     * 拡張コンポーネントにコンテキストを渡すときはかならずキャッシュのほうを渡すこと。
     */
    const contextsRef = useRef(contexts);
    contextsRef.current = useMemo(() => {
        if(isEditing)
        {
            return contextsRef.current;
        }

        return contexts;
    }, [isEditing, /*  */ contexts]);

    const ctx = contextsRef.current;
    const tokenType = singleToken?.getType() ?? '';

    const tokenEditorComponents = useMemo(() => {
         const tokenEditorComponents = componentAdapter.getTokenEditorComponents(contexts);
         return filterTokenEditorComponents(tokenType, tokenEditorComponents);
    }, [contexts, componentAdapter, tokenType]);

    const extensionComponents = useMemo(() => {
         return componentAdapter.getExtensionComponents(contexts);
    }, [contexts, componentAdapter]);



    const extensionEditors = useMemo(() => [...extensionComponents, ...tokenEditorComponents].map(({ label, component: ExtensionEditor }) => (
        <PanelComponent title={label}>
            <LoadingPanel isLoading={isEditing}>
                { singleToken && <ExtensionEditor key={singleToken.getType()} token={singleToken} contexts={ctx} /> }
            </LoadingPanel>
        </PanelComponent>
    )), [ctx, isEditing, singleToken, tokenEditorComponents, extensionComponents, singleToken]);

    
    return extensionEditors;
}


// ツールバーに表示するコマンドをフィルタリングして返します。
export const useToolbarCommandItems = () =>
{
    const contexts = useExtensionContexts();
    const editorComponentAdapter = useMarkdownEditorComponentAdapter();

    const rootCommandItems = useMemo(() => {
        const root = editorComponentAdapter.getToolbarRootCommandItem(contexts);

        // 孫を持つ子コマンドの場合はコマンドを持たないとして表示します。
        // コマンドを持っている場合は実行可能かどうかを確認します。
        return (root.children ?? []).filter(child => !child.command || child.command?.canExecute());

    }, [contexts, editorComponentAdapter]);

    return rootCommandItems;
}

