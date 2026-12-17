import { ICommandItem, IRootCommandItem, IToken, MarkdownCore } from "@kurage/markdown-core";
import { ExtensionContexts } from "./hooks";
import { IFormTemplates } from "./components/FormTemplates";
import { MarkdownEditorComponent, MarkdownViewerComponent } from "./components/EditorType";
import { MarkdownViewer } from "./components/MarkdownViewer";
import { MonacoEditor } from "./components/MonacoEditor";

export enum MarkdownCommandType
{
    Toolbar = "toolbar",
    Sidebar = "sidebar"
}

export interface IMarkdownEditorComponentAdapter
{
    getFormTemplates(contexts: ExtensionContexts): IFormTemplates;
    getExtensionComponents(contexts: ExtensionContexts): TokenEditorComponentItem[];
    getTokenEditorComponents(contexts: ExtensionContexts): TokenEditorComponentItem[];
    getToolbarRootCommandItem(contexts: ExtensionContexts): IRootCommandItem;
    getViewerComponent(defaultComponent?: MarkdownViewerComponent): MarkdownViewerComponent;
    getEditorComponent(defaultComponent?: MarkdownEditorComponent): MarkdownEditorComponent;
}

export abstract class MarkdownEditorComponentAdapter implements IMarkdownEditorComponentAdapter
{
    public getViewerComponent(defaultComponent: MarkdownViewerComponent = MarkdownViewer): MarkdownViewerComponent
    {
        return defaultComponent;
    }

    public getEditorComponent(defaultComponent: MarkdownEditorComponent = MonacoEditor): MarkdownEditorComponent
    {
        return defaultComponent;
    }

    public abstract getFormTemplates(contexts: ExtensionContexts): IFormTemplates;
    
    public getTokenEditorComponents(contexts: ExtensionContexts): TokenEditorComponentItem[]
    {
        return [];
    }
    public getExtensionComponents(contexts: ExtensionContexts): TokenEditorComponentItem[]
    {
        return [];
    }

    public getToolbarRootCommandItem(contexts: ExtensionContexts): IRootCommandItem
    {
        const core = contexts.coreContext?.coreSession?.markdownCore;
        return core?.getCommandsMap() ?? (() => { throw new Error("Failed to get commands map."); })();
    }

}



export interface TokenEditorProps
{
    token: IToken;
    contexts: ExtensionContexts;
}

export interface TokenEditorComponentItem
{
    type: string;
    label: string;
    component: (props: TokenEditorProps) => JSX.Element
}



export type TokenCommandsInfo =
{
    isShow(type: string, contexts: ExtensionContexts): boolean;

    /**
     * 
     * 極力キャッシュするようにしてください。
     */
    getCommandItems(type: string, contexts: ExtensionContexts): ICommandItem[];
}




export const filterTokenEditorComponents = (type: string, componentInfos: TokenEditorComponentItem[]) =>
{
    return componentInfos.filter(ei => ei.type === type);
}




