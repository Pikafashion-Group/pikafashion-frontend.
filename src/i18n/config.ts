import i18n from "i18next";
import ICU from "i18next-icu";
import { initReactI18next } from "react-i18next";

import es from "../messages/es.json";

document.documentElement.lang = "es";
document.documentElement.dir = "ltr";

void i18n
  .use(ICU)
  .use(initReactI18next)
  .init({
    lng: "es",
    supportedLngs: ["es"],
    fallbackLng: "es",
    resources: { es: { translation: es } },
    ns: ["translation"],
    defaultNS: "translation",
    keySeparator: ".",
    nsSeparator: false, // Las claves y los valores pueden contener ":".
    returnNull: false,
    returnObjects: false,
    interpolation: { escapeValue: false }, // React ya escapa el contenido.
    react: { useSuspense: true },
  });

export default i18n;
