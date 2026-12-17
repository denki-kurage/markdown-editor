import { ICommandItem } from "@kurage/markdown-core";
import { ExtensionContexts } from "../hooks";
import { MarkdownEditorComponentAdapter, TokenEditorComponentItem } from "../IMarkdownEditorComponentAdapter";
import { CommandToolbarProps, IFormTemplates, PanelProps } from "./FormTemplates";
import { DefaultControlPanel, DefaultDialogComponent, DefaultEditorSettingForm, DefaultOtherSettingsForm } from "./DefaultForms";
import { DefaultLoading } from "./Loading";
import { createTokenEditorItems } from "./default-text-editors";
import type { Translate } from "../context/localize-context";


const DefaultPanel = ({ title, children }: PanelProps) =>
{
    return (
        <section aria-label={title}>
            <h2>{title}</h2>
            {children}
        </section>
    );
}

const DefaultToolbarGroup = ({ root }: CommandToolbarProps) =>
{
    return (
        <div role="group" aria-label={root.label}>
            {root.children?.map(item => item.children?.length ? (
                <div key={item.name} role="group" aria-label={item.label}>
                    {item.children.map(child => (
                        <button
                            key={child.name}
                            type="button"
                            disabled={!child.command?.canExecute()}
                            onClick={() => child.command?.execute()}
                        >
                            {child.label}
                        </button>
                    ))}
                </div>
            ) : (
                <button
                    key={item.name}
                    type="button"
                    disabled={!item.command?.canExecute()}
                    onClick={() => item.command?.execute()}
                >
                    {item.label}
                </button>
            ))}
        </div>
    );
}


const defaultForms: IFormTemplates = {
    DialogTemplate: DefaultDialogComponent,
    EditorSettingComponent: DefaultEditorSettingForm,
    OtherSettingComponent: DefaultOtherSettingsForm,
    ControlPanelComponent: DefaultControlPanel,
    LoadingComponent: DefaultLoading,
    PanelComponent: DefaultPanel,
    ToolbarGroup: DefaultToolbarGroup,
    ExtensionSettingComponents: []
}

export class DefaultMarkdownEditorComponentAdapter extends MarkdownEditorComponentAdapter
{
    public constructor(private readonly localize: Translate = text => text)
    {
        super();
    }

    public getFormTemplates(contexts: ExtensionContexts): IFormTemplates
    {
        return defaultForms;
    }

    public getExtensionComponents(contexts: ExtensionContexts): TokenEditorComponentItem[]
    {
        /** TODO: ウェブ版ではなくこっちにデフォルトフォームを追加 */
        return createTokenEditorItems(this.localize);
    }

}














