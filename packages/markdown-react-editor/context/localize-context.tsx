import { createContext, useContext } from "react";

type LocalizeContextType = (text: string, domain?: string | undefined) => string;

const LocalizeContext = createContext<LocalizeContextType>(null as any);

export const useLocalizeContext = () => useContext(LocalizeContext);
export const LocalizeContextProvider = LocalizeContext.Provider;
