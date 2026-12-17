import { CheckboxControl } from "@wordpress/components";
import { BaseConfiguration, ExMarkdownCore, ExtensionConfigStorageHelper } from "@kurage/markdown-core-extensions";
import { ExtensionSettingsProps } from "@kurage/markdown-react-editor";

export const TOKEN_EXPLORER = 'markdown_block_editor_.Core.TokenExplorer';


export const ExtensionSettings = ({ extensionContexts }: ExtensionSettingsProps) =>
{
    const { coreContext, localize } = extensionContexts;
    const { configurationStorage, coreSession } = coreContext;
    const { markdownCore } = coreSession!;

    const exc = (markdownCore as ExMarkdownCore).configurations;
    const autoFormatter = exc.autoFormatter;
    const decorator = exc.decorator;

    // TODO: 後でmarkdown-core-extensionsに移動する。
    const tokenEditor = new TokenEditorConfig(new ExtensionConfigStorageHelper(configurationStorage))
    



    return (
        <>
            <h2>{localize('Extension Settings', 'markdown-block-editor-extensions')}</h2>

            <CheckboxControl
                label={localize('Enabled Token Explorer', 'markdown-block-editor-extensions')}
                checked={tokenEditor.getValue()}
                onChange={c => c ? tokenEditor.on() : tokenEditor.off()}
                />
            
            
            <CheckboxControl
                label={localize('Enabled Auto Table Formatter', 'markdown-block-editor-extensions')}
                checked={autoFormatter.getValue()}
                onChange={c => c ? autoFormatter.on() : autoFormatter.off()}
                />
            
            <CheckboxControl
                label={localize('Enabled Table Decoration', 'markdown-block-editor-extensions')}
                checked={decorator.getValue()}
                onChange={c => c ? decorator.on() : decorator.off()}
                />

        </>
    ) as JSX.Element;
}

class TokenEditorConfig extends BaseConfiguration
{
    public constructor(helper: ExtensionConfigStorageHelper)
    {
        super(helper);
    }

    public getValue(): boolean
    {
        return this.helper.getEnabledTokenExplorer();
    }

    public on(): void
    {
        this.helper.setEnableTokenExplorer(true);
    }

    public off(): void
    {
        this.helper.setEnableTokenExplorer(false);
    }
}
