const DATABASE_NAME = "pikagestion-product-images";
const STORE_NAME = "images";

interface StoredImage {
  id: string;
  blob: Blob;
  contentType: string;
  createdAt: string;
}

/** Límite del adaptador de almacenamiento: el servicio de imágenes puede reemplazarse sin cambiar los registros ni la interfaz de productos. */
export interface ProductImageStorageAdapter {
  put(image: StoredImage): Promise<void>;
  get(id: string): Promise<StoredImage | null>;
  delete(id: string): Promise<void>;
}

function openImageDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("No se pudo abrir el almacenamiento de imágenes."));
  });
}

const indexedDbAdapter: ProductImageStorageAdapter = {
  async put(image) {
    const database = await openImageDatabase();
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readwrite");
      transaction.objectStore(STORE_NAME).put(image);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("No se pudo guardar la imagen."));
      transaction.onabort = () => reject(transaction.error ?? new Error("Se canceló el guardado de la imagen."));
    }).finally(() => database.close());
  },
  async get(id) {
    const database = await openImageDatabase();
    return new Promise<StoredImage | null>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).get(id);
      request.onsuccess = () => resolve((request.result as StoredImage | undefined) ?? null);
      request.onerror = () => reject(request.error ?? new Error("No se pudo leer la imagen."));
      transaction.oncomplete = () => database.close();
      transaction.onerror = () => { database.close(); reject(transaction.error); };
    });
  },
  async delete(id) {
    const database = await openImageDatabase();
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readwrite");
      transaction.objectStore(STORE_NAME).delete(id);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error("No se pudo eliminar la imagen."));
      transaction.onabort = () => reject(transaction.error ?? new Error("Se canceló la eliminación de la imagen."));
    }).finally(() => database.close());
  },
};

export async function saveProductImage(file: File): Promise<string> {
  const id = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `image-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  await indexedDbAdapter.put({ id, blob: file, contentType: file.type, createdAt: new Date().toISOString() });
  return id;
}

export async function getProductImage(imageId: string): Promise<Blob | null> {
  return (await indexedDbAdapter.get(imageId))?.blob ?? null;
}

export function deleteProductImage(imageId: string): Promise<void> {
  return indexedDbAdapter.delete(imageId);
}
