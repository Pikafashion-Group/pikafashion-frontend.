import type es from "@/messages/es.json";

export type Messages = typeof es;

/** Cada ruta separada por puntos en Messages que apunta a un objeto (un espacio de nombres válido). */
type NamespacePaths<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends Record<string, unknown>
    ? `${P}${K}` | NamespacePaths<T[K], `${P}${K}.`>
    : never;
}[keyof T & string];

export type Namespace = NamespacePaths<Messages>;
export type TranslationValues = Record<string, string | number | Date>;
export type Translator = (key: string, values?: TranslationValues) => string;
