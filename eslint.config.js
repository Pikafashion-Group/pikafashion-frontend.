import js from "@eslint/js";
import oxlint from "eslint-plugin-oxlint";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores(["dist", "public/maplibre"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended, // Solo reglas sin análisis de tipos; Oxlint se encarga de las reglas con tipos.
      reactHooks.configs.flat.recommended, // Mantiene las reglas del compilador de la versión 7.
      reactRefresh.configs.vite,
    ],
    languageOptions: { ecmaVersion: "latest", globals: globals.browser },
  },
  // DEBE ir al final: desactiva todas las reglas ya habilitadas en .oxlintrc.json.
  ...oxlint.buildFromOxlintConfigFile("./.oxlintrc.json", {
    typeAware: true,
  }),
]);
