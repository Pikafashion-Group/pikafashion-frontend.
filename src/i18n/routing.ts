export const routing = { locales: ["es"], defaultLocale: "es" } as const;

export type Locale = "es";

export const isLocale = (value: unknown): value is Locale => value === "es";

export const isRtl = (_locale: Locale): boolean => false;
