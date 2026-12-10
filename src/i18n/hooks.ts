import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import i18n from "./config";
import { type Locale } from "./routing";
import type { Namespace, TranslationValues, Translator } from "./types";

/** Alternativa compatible con next-intl `useTranslations(namespace?)`. */
export function useTranslations(namespace?: Namespace): Translator {
  const { t } = useTranslation(undefined, { keyPrefix: namespace });
  return useMemo<Translator>(
    () => (key: string, values?: TranslationValues) => t(key, values) as string,
    [t], // `t` cambia de identidad al cambiar el idioma y actualiza los componentes que la usan.
  );
}

/** Alternativa compatible con next-intl `useLocale()`. */
export function useLocale(): Locale {
  return "es";
}

/** Traductor sin hook para opciones de gráficas y utilidades, similar a next-intl `getTranslations`. */
export function getTranslations(namespace?: Namespace): Translator {
  const t = i18n.getFixedT(null, null, namespace);
  return (key, values) => t(key, values) as string;
}
