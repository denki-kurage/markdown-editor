
let defaultLocaleFunc = (text: string, domain?: string) =>
{
    return text;
}
/**
 * 
 * まだ使用未定。
 * 
 */
export const __ = defaultLocaleFunc;

export const overrideLocale = (locale: typeof defaultLocaleFunc) =>
{
    defaultLocaleFunc = locale;
}


