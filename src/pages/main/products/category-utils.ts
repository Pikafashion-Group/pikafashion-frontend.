export function normalizeCategories(categories: string[]) {
  const seen = new Set<string>();
  return categories
    .map((category) => category.trim())
    .filter((category) => {
      const normalized = getCategoryKey(category);
      if (!normalized || seen.has(normalized)) return false;
      seen.add(normalized);
      return true;
    });
}

export function getCategoryKey(category: string) {
  return category.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("es");
}
