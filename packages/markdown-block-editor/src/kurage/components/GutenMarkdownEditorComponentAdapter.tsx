import { ICommandItem } from "@kurage/markdown-core";
import { ExtensionContexts, IFormTemplates } from "@kurage/markdown-react-editor";
import { CodeTokenEditor, HeadingTokenEditor, ResourceTokenEditor, TableTokenEditor, TextTokenEditor } from "./token-editors";
import { MarkdownEditorComponentAdapter, TokenEditorComponentItem } from "@kurage/markdown-react-editor";
import { GutenControlPanel, GutenDialogComponent, GutenEditorSettings, GutenLoading, GutenOtherSettings, GutenPanelComponent } from "./GutenEditorSettings";
import { CommandToolbarGroup } from "./CommandToolbarGroup";


// Gutenberg-specific integration: move this section when extracting the Gutenberg version.
const defaultTokenEditorComponentInfos: TokenEditorComponentItem[] = [
    { type: 'text', label: 'Text Editor', component: TextTokenEditor },
    { type: 'heading', label: 'Heading', component: HeadingTokenEditor },
    { type: 'code', label: 'Code', component: CodeTokenEditor },
    { type: 'table', label: 'Table', component: TableTokenEditor },
    { type: 'tableRow', label: 'Table Row', component: TableTokenEditor },
    { type: 'tableCell', label: 'Table Cell', component: TableTokenEditor },
    { type: 'link', label: 'Link', component: ResourceTokenEditor },
    { type: 'image', label: 'Image', component: ResourceTokenEditor },
];





export class GutenMarkdownEditorComponentAdapter extends MarkdownEditorComponentAdapter
{
    public getFormTemplates(contexts: ExtensionContexts): IFormTemplates
    {
        return {
            DialogTemplate: GutenDialogComponent,
            EditorSettingComponent: GutenEditorSettings,
            OtherSettingComponent: GutenOtherSettings,
            ControlPanelComponent: GutenControlPanel,
            LoadingComponent: GutenLoading,
            PanelComponent: GutenPanelComponent,
            ToolbarGroup: CommandToolbarGroup,
            ExtensionSettingComponents: []
        }
    }

    public getTokenEditorComponents(contexts: ExtensionContexts): TokenEditorComponentItem[]
    {
        return [...defaultTokenEditorComponentInfos];
    }


    protected getSidebarCommandItems(contexts: ExtensionContexts): ICommandItem[]
    {
        return [];
    }

    protected getToolbarCommandItems(contexts: ExtensionContexts): ICommandItem[]
    {
        return [];
    }
}
