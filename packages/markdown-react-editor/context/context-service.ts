import { IAppContext, IConfigurationStorage, MarkdownCore } from "@kurage/markdown-core";
import { ISettingOptions } from "../ISettingOptions";
import { ISettings } from "../ISettings";
import { IMarkdownBlockEditorState } from "../type";
import { IMarkdownEditorComponentAdapter } from "../IMarkdownEditorComponentAdapter";
import type { Translate } from "./localize-context";


export interface IContextData
{
    attributes: MarkdownDocumentAttributes;
    settings: ISettings;
    settingOptions: ISettingOptions;
    configurationStorage: IConfigurationStorage;
}

export interface IContextServices
{
    createMarkdownCore: (editorContext: IAppContext, configurationStorage: IConfigurationStorage) => MarkdownCore;
    createComponentAdapter: (translate?: Translate) => IMarkdownEditorComponentAdapter;
    parseSaveMarkdown(markdown: string): string;
    standardizeReturnKey: (markdown: string) => string;
    updateAttributes: (attributes: Partial<MarkdownDocumentAttributes>) => void;
    localizedText: Translate;
}

export type MarkdownContextServices =
{
    contextService: IContextServices;
    contextData: IContextData;
}


export type MarkdownDocumentAttributes =
{
    markdown: string;
    editHeight: number | undefined;
    viewMode: MarkdownViewMode;
    html: string;
};
export type MarkdownViewMode = "code" | "view" | "both";
