import { IAppContext, IConfigurationStorage, MarkdownCore } from "@kurage/markdown-core"
import { useMemo } from "@wordpress/element";
import { addFilter, applyFilters } from '@wordpress/hooks'
import { useDispatch, useSelect } from "@wordpress/data";
import { store } from "./store";
import { createDefaultContextServices, ISettings, MarkdownDocumentAttributes } from "@kurage/markdown-react-editor";
import { ISettingOptions } from "@kurage/markdown-react-editor";
import { __ } from "@wordpress/i18n";
import { IContextData, IContextServices } from "@kurage/markdown-react-editor";
import { IComponentViewModels } from "@kurage/markdown-react-editor";
import { GutenMarkdownEditorComponentAdapter } from "./components/GutenMarkdownEditorComponentAdapter";


addFilter(
    'markdown_block_editor_create_markdown_core',
    'kurage/markdown-block-editor',
    (core: MarkdownCore|undefined, { appContext, configStorage }: { appContext: IAppContext; settings: ISettings; settingOptions: ISettingOptions; configStorage: IConfigurationStorage }) =>
    {
        return new MarkdownCore(appContext, configStorage);
    }
)



export const createWordPressServiceContexts = ({ setAttributes }: any) =>
{
    return useMemo(() => {
        const cs: IContextServices = 
        {
            ...createDefaultContextServices(),
            updateAttributes: setAttributes,
            createComponentAdapter: () => new GutenMarkdownEditorComponentAdapter(),
        };
        
        return applyFilters('markdown_block_editor_context_services', cs) as IContextServices|undefined;
    }, [setAttributes]);
}



export const useWordPressProperties = (clientId: string, attributes: MarkdownDocumentAttributes) =>
{
	const { updateSettings } = useDispatch(store);
	const editorState = useSelect(select => select(store).getEditorState(clientId), [clientId]);

    const { settings, settingOptions } = useSelect(select => {
        const s = select(store);
        return { settings: s.getSettings(), settingOptions: s.getSettingOptions() };
    }, []);

    const configurationStorage: IConfigurationStorage = useMemo(() => {
        return {
            getValue: <T,>(name: string) =>
            {
                return settings?.configurations?.[name] as T;
            },
            setValue: <T,>(name: string, value: T) =>
            {
                if(settings)
                {
                    const configurations = { ...settings.configurations, [name]: value };
                    updateSettings({ configurations });
                }
            }
        }
    }, [settings, updateSettings]);

    const value = useMemo<IContextData|undefined>(() => {
        
        if(!settings || !settingOptions)
        {
            return undefined;
        }

        console.log(settingOptions)

        return {
            attributes,
            settings,
            settingOptions,
            editorState,
            configurationStorage
        }

    }, [attributes, settings, settingOptions, configurationStorage, editorState]);
    
    return value;
}



export const useWordPressComponentViewModels = () =>
{
    const { storeState } = useSelect(select => {
        const s = select(store);
        const storeState = s.getStoreState();
        return { storeState }
    }, []);

    const { updateSettings } = useDispatch(store);


    const updateFontFamily = (fontFamily: string) =>
    {
        updateSettings({ fontFamily })
    }

    const updateFontSize = (fontSize: number) =>
    {
        updateSettings({ fontSize })
    }

    const vm = useMemo<IComponentViewModels|undefined>(() => {
        if(storeState)
        {
            return ({
                settingsViewModel: {
                    errorMessage: storeState.faultMessage,
                    isLoading: storeState.isLoading,
                    updateFontFamily,
                    updateFontSize,
                    updateSettings
                }
            });
        }
    }, [storeState])

    return vm;
}