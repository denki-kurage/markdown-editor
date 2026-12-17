import { ComponentType, createContext, ReactNode, useCallback, useContext, useEffect, useId, useMemo, useState } from "react";
import { IConfigurationStorage, MarkdownCore } from "@kurage/markdown-core";
import { MarkdownEditorAttributeContextProvider } from "./markdown-editor-attribute-context";
import { MarkdownCoreContextProvider } from "./markdown-core-context";
import { MarkdownEditorStateContextProvider } from "./markdown-editor-state-context";
import { MarkdownTokenContextProvider } from "./markdown-token-context";
import { IContextData, IContextServices, MarkdownDocumentAttributes } from "./context-service";
import { IComponentViewModels, ISettingsViewModel } from "../component-view-models";
import { ComponentViewModelContextProvider } from "../components/ComponentViewModelContext";
import { DefaultMarkdownEditorComponentAdapter } from "../components/DefaultMarkdownEditorComponentAdapter";
import { DefaultLoading } from "../components/Loading";
import { IMarkdownEditorComponentAdapter } from "../IMarkdownEditorComponentAdapter";
import { ISettings } from "../ISettings";
import { ISettingOptions } from "../ISettingOptions";
import { parseSaveMarkdown } from "../parser";
import { IMarkdownBlockEditorState } from "../type";
import { MarkdownEditorComponentAdapterProvider } from "./markdown-editor-component-adapter";
import { LocalizeContextProvider } from "./localize-context";


/** 共通部 */

export type MarkdownEditorProviderProps = {
    children: ReactNode;

    settingsViewModel: ISettingsViewModel;
    
    // Context Services and Data
    contextServices: IContextServices;
    contextData: IContextData;
};



export const createDefaultContextServices = (): IContextServices => { 
    return {
        createComponentAdapter: translate => new DefaultMarkdownEditorComponentAdapter(translate),
        localizedText: (text: string) => text,
        createMarkdownCore: (editorContext, configurationStorage) => new MarkdownCore(editorContext, configurationStorage),
        parseSaveMarkdown,
        standardizeReturnKey: (markdown: string) => markdown.replace(/\r\n|\n/g, "\n"),
        updateAttributes: () => {},
    };
};

export const MarkdownEditorProvider = ({
    children,
    contextServices,
    contextData,
    settingsViewModel,
}: MarkdownEditorProviderProps) =>
{
    const clientId = useId();

    return (
        <ContextProviders
            contextData={contextData}
            contextServices={contextServices}
            viewModels={{ settingsViewModel }}
            clientId={clientId}
            blockEditorProps={{}}
            loadingComponent={<p>{contextServices.localizedText('Loading...', 'markdown-block-editor')}</p>}
        >
            {children}
        </ContextProviders>
    );
};

/** ここまで共通部 */


export type ContextProvidersProps =
{
    children: ReactNode;
    contextData: IContextData;
    viewModels: IComponentViewModels,
    contextServices: IContextServices;
    clientId: string;
    blockEditorProps: any;
    loadingComponent: ReactNode;
};


export const ContextProviders = ({
    children,
    contextServices,
    contextData,
    viewModels,
    loadingComponent,
    clientId,
    blockEditorProps,
}: ContextProvidersProps) => {
    
    const localize = useCallback((text: string, domain?: string) => contextServices.localizedText(text, domain), [contextServices]);
    const componentAdapter = useMemo(() => contextServices.createComponentAdapter(localize), [contextServices, localize]);

    return (
        <LoadingContext messageNode={loadingComponent}>
            <LocalizeContextProvider value={localize}>
                <MarkdownEditorAttributeContextProvider contextServices={contextServices} contextData={contextData}>
                    <MarkdownCoreContextProvider contextData={contextData} contextServices={contextServices}>
                        <MarkdownEditorStateContextProvider contextServices={contextServices} clientId={clientId} blockEditorProps={blockEditorProps}>
                            <ComponentViewModelContextProvider value={viewModels}>
                                <MarkdownEditorComponentAdapterProvider value={componentAdapter}>
                                    <MarkdownTokenContextProvider>
                                        {children}
                                    </MarkdownTokenContextProvider>
                                </MarkdownEditorComponentAdapterProvider>
                            </ComponentViewModelContextProvider>
                        </MarkdownEditorStateContextProvider>
                    </MarkdownCoreContextProvider>
                </MarkdownEditorAttributeContextProvider>
            </LocalizeContextProvider>
        </LoadingContext>
    )
};


export type LoadingContextProps = {
    children: ReactNode;
    isLoading?: boolean;
    messageNode: ReactNode;
}

type LoadingContextValue = {
    isLoading: boolean;
    setIsLoading: (isLoading: boolean) => void;
};

const LoadingStateContext = createContext<LoadingContextValue | null>(null);

export const useLoadingContext = (): LoadingContextValue =>
{
    const context = useContext(LoadingStateContext);
    if (!context)
    {
        throw new Error("useLoadingContext must be used within LoadingContext");
    }
    return context;
};

export const LoadingContext = ({ children, isLoading: initialIsLoading = false, messageNode }: LoadingContextProps) =>
{
    const [isLoading, setIsLoading] = useState(initialIsLoading);

    return (
        <LoadingStateContext.Provider value={{ isLoading, setIsLoading }}>
            <div style={{ position: "relative" }}>
                {children}
                {isLoading && <LoadingPanel messageNode={messageNode} />}
            </div>
        </LoadingStateContext.Provider>
    )
}

const LoadingPanel = ({ messageNode }: { messageNode: ReactNode }) =>
{
    return (
        <div
            role="status"
            style={{
                position: "absolute",
                inset: 0,
                zIndex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(255, 255, 255, 0.75)",
            }}
        >
            {messageNode}
        </div>
    )
}
