import { ICommandItem } from "@kurage/markdown-core";
import { ExtensionContexts, IFormTemplates } from "@kurage/markdown-react-editor";
import { CodeTokenEditor, HeadingTokenEditor, ResourceTokenEditor, TableTokenEditor, TextTokenEditor } from "./token-editors";
import { MarkdownEditorComponentAdapter, TokenEditorComponentItem } from "@kurage/markdown-react-editor";
import { GutenControlPanel, GutenDialogComponent, GutenEditorSettings, GutenLoading, GutenOtherSettings, GutenPanelComponent } from "./GutenEditorSettings";
import { CommandToolbarGroup } from "./CommandToolbarGroup";


// Gutenberg-specific integration: move this section when extracting the Gutenberg version.
type Translate = (text: string, domain?: string) => string;





export class GutenMarkdownEditorComponentAdapter extends MarkdownEditorComponentAdapter
{
    public constructor(private readonly __: Translate = text => text)
    {
        super();
    }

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
        const __ = this.__;
        return [
            { type: 'text', label: __('Text Editor', 'markdown-block-editor'), component: TextTokenEditor },
            { type: 'heading', label: __('Heading', 'markdown-block-editor'), component: HeadingTokenEditor },
            { type: 'code', label: __('Code', 'markdown-block-editor'), component: CodeTokenEditor },
            { type: 'table', label: __('Table', 'markdown-block-editor'), component: TableTokenEditor },
            { type: 'tableRow', label: __('Table Row', 'markdown-block-editor'), component: TableTokenEditor },
            { type: 'tableCell', label: __('Table Cell', 'markdown-block-editor'), component: TableTokenEditor },
            { type: 'link', label: __('Link', 'markdown-block-editor'), component: ResourceTokenEditor },
            { type: 'image', label: __('Image', 'markdown-block-editor'), component: ResourceTokenEditor },
        ];
    }



}
