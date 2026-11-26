import { ICommandItem, IToken } from "@kurage/markdown-core";
import { ExtensionContexts } from "./hooks";
import { IFormTemplates } from "./components/FormTemplates";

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
    getCommandItems(contexts: ExtensionContexts, type: MarkdownCommandType): ICommandItem[];
}

export abstract class MarkdownEditorComponentAdapter implements IMarkdownEditorComponentAdapter
{
    public abstract getFormTemplates(contexts: ExtensionContexts): IFormTemplates;
    
    public getTokenEditorComponents(contexts: ExtensionContexts): TokenEditorComponentItem[]
    {
        return [];
    }
    public getExtensionComponents(contexts: ExtensionContexts): TokenEditorComponentItem[]
    {
        return [];
    }

    public getCommandItems(contexts: ExtensionContexts, type: MarkdownCommandType): ICommandItem[]
    {
        return type === MarkdownCommandType.Sidebar ? this.getSidebarCommandItems(contexts) : this.getToolbarCommandItems(contexts);
    }

    protected getToolbarCommandItems(contexts: ExtensionContexts): ICommandItem[]
    {
        const core = contexts.coreContext?.coreSession?.markdownCore;
        return core?.getCommandsMap()?.children ?? [];
    }
    
    protected getSidebarCommandItems(contexts: ExtensionContexts): ICommandItem[]
    {
        return [];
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




export const filterActiveCommands = (commands: ICommandItem[]) =>
{
    return commands.filter(ci => !ci.command || ci.command.canExecute());
}


export const filterTokenEditorComponents = (type: string, componentInfos: TokenEditorComponentItem[]) =>
{
    return componentInfos.filter(ei => ei.type === type);
}





