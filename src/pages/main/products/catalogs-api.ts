export interface ProductPdfCatalog {
  id: string;
  name: string;
  category: string;
  filePath: string;
  uploadedAt: string;
}

const apiBase = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
export const MAX_CATALOG_SIZE_BYTES = 50 * 1024 * 1024;
const DEFAULT_TIMEOUT_MS = 30_000;
const UPLOAD_TIMEOUT_MS = 120_000;

class CatalogApiError extends Error {
  readonly status?: number;
  readonly timedOut: boolean;

  constructor(message: string, status?: number, timedOut = false) {
    super(message);
    this.name = "CatalogApiError";
    this.status = status;
    this.timedOut = timedOut;
  }
}

export function toUserMessage(error: unknown): string {
  if (error instanceof CatalogApiError) {
    if (error.timedOut) return "La solicitud tardó demasiado. Revisa tu conexión e inténtalo de nuevo.";
    if (error.status === 413) return "El PDF supera el tamaño máximo permitido (50 MB).";
    if (error.status === 401 || error.status === 403) return "No tienes permiso para esta operación. Revisa la configuración de Supabase.";
    if (error.status === 404) return "No se encontró el catálogo.";
    return error.message || "No fue posible completar la operación.";
  }

  if (error instanceof TypeError || (error instanceof Error && /failed to fetch/i.test(error.message))) {
    return "No se pudo conectar con el servidor. Verifica que el backend esté corriendo en el puerto 4000.";
  }
  if (error instanceof Error && /timeout|timed out|aborted/i.test(error.message)) {
    return "La solicitud tardó demasiado. Revisa tu conexión e inténtalo de nuevo.";
  }
  return error instanceof Error && error.message
    ? error.message
    : "No fue posible completar la operación.";
}

async function request<T>(path: string, init: RequestInit = {}, timeoutMs = DEFAULT_TIMEOUT_MS): Promise<T> {
  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  let response: Response;
  try {
    response = await fetch(`${apiBase}/api/catalogs${path}`, { ...init, signal: controller.signal });
  } catch (error) {
    if (timedOut) throw new CatalogApiError("timeout", undefined, true);
    if (error instanceof TypeError) throw new CatalogApiError("connection");
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: string } | null;
    throw new CatalogApiError(body?.error ?? "No fue posible completar la operación.", response.status);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const listProductCatalogs = () => request<ProductPdfCatalog[]>("");

export function saveProductCatalog(file: File, name: string, category: string, id?: string) {
  const query = new URLSearchParams({ name, category });
  return request<ProductPdfCatalog>(id ? `/${id}?${query}` : `?${query}`, {
    method: id ? "PUT" : "POST",
    headers: { "Content-Type": "application/pdf" },
    body: file,
  }, UPLOAD_TIMEOUT_MS);
}

export const deleteProductCatalog = (id: string) => request<void>(`/${id}`, { method: "DELETE" });

export function updateProductCatalogDetails(id: string, name: string, category: string) {
  return request<ProductPdfCatalog>(`/${id}/details`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, category }),
  });
}

export async function getProductCatalogUrl(id: string) {
  const result = await request<{ url: string }>(`/${id}/open`);
  return result.url;
}
