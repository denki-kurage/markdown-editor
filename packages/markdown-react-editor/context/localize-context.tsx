import { createContext, useContext } from "react";

export type Translate = (text: string, textDomain?: string) => string;

const LocalizeContext = createContext<Translate | null>(null);
const identity: Translate = text => text;

export const useLocalize = () => {
    const translate = useContext(LocalizeContext);
    if (!translate) {
        throw new Error("useLocalize must be used within a LocalizeContextProvider");
    }
    return translate;
};
export const useTranslator = useLocalize;
export const useLocalizor = useLocalize;
export const useLocalizeOrDefault = () => useContext(LocalizeContext) ?? identity;
export const LocalizeContextProvider = LocalizeContext.Provider;
