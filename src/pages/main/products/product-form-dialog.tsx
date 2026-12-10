import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { PlusIcon, SearchIcon } from "@/icons";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { FulfillmentType, Product, ProductFormValues } from "./types";
import { getProductImage } from "./image-storage";

interface ProductFormDialogProps {
  open: boolean;
  product: Product | null;
  categories: string[];
  onOpenChange: (open: boolean) => void;
  onSave: (values: ProductFormValues, stockChangeReason: string, imageFile: File | null) => string | null | Promise<string | null>;
  onCategoryAdd: (category: string) => string | null;
}

type ProductFormDraft = Omit<ProductFormValues, "cost" | "salePrice" | "stock" | "stockMin"> & {
  cost: string;
  salePrice: string;
  stock: string;
  stockMin: string;
  stockChangeReason: string;
};

const emptyValues: ProductFormDraft = {
  reference: "",
  name: "",
  category: "",
  cost: "",
  salePrice: "",
  stock: "",
  stockMin: "",
  status: "active",
  fulfillmentType: "physical",
  stockChangeReason: "",
  imageId: null,
};

const fieldClassName = "flex flex-col gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300";
const selectClassName = "h-11 w-full rounded-[10px] border border-gray-300 bg-white px-3 text-sm text-gray-800 shadow-theme-xs outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90";

export default function ProductFormDialog({
  open,
  product,
  categories,
  onOpenChange,
  onSave,
  onCategoryAdd,
}: ProductFormDialogProps) {
  const initialValues: ProductFormDraft = product
    ? {
        reference: product.reference,
        name: product.name,
        category: product.category,
        cost: String(product.cost),
        salePrice: String(product.salePrice),
        stock: String(product.stock),
        stockMin: String(product.stockMin),
        status: product.status,
        fulfillmentType: product.fulfillmentType,
        stockChangeReason: "",
        imageId: product.imageId ?? null,
      }
    : emptyValues;
  const [values, setValues] = useState<ProductFormDraft>(initialValues);
  const [categorySearch, setCategorySearch] = useState(initialValues.category);
  const [categoryPickerOpen, setCategoryPickerOpen] = useState(false);
  const [categoryManagerOpen, setCategoryManagerOpen] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [managerError, setManagerError] = useState("");
  const [error, setError] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const imagePreviewRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    if (!imageFile && values.imageId) {
      void getProductImage(values.imageId).then((blob) => {
        if (!active || !blob) return;
        objectUrl = URL.createObjectURL(blob);
        imagePreviewRef.current = objectUrl;
        setImagePreviewUrl(objectUrl);
      }).catch(() => {
        if (active) setImagePreviewUrl(null);
      });
    }
    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
        if (imagePreviewRef.current === objectUrl) imagePreviewRef.current = null;
      }
    };
  }, [imageFile, values.imageId]);

  useEffect(() => () => {
    if (imagePreviewRef.current) URL.revokeObjectURL(imagePreviewRef.current);
  }, []);

  const filteredCategories = useMemo(() => {
    const query = categorySearch.trim().toLocaleLowerCase("es");
    return categories.filter((category) => category.toLocaleLowerCase("es").includes(query));
  }, [categories, categorySearch]);

  const update = <K extends keyof ProductFormDraft>(key: K, value: ProductFormDraft[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setError("");
  };

  const handleFulfillmentChange = (fulfillmentType: FulfillmentType) => {
    setValues((current) => ({
      ...current,
      fulfillmentType,
      ...(fulfillmentType === "on-demand" ? { stock: "0", stockMin: "0" } : {}),
    }));
    setError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!values.reference.trim() || !values.name.trim() || !values.category.trim()) {
      setError("Completa la referencia, el nombre y la categoría.");
      return;
    }
    if (!values.cost.trim() || !values.salePrice.trim() || !values.stock.trim() || !values.stockMin.trim()) {
      setError("Completa el costo, el precio de venta, las existencias y el stock mínimo.");
      return;
    }
    const cost = Number(values.cost);
    const salePrice = Number(values.salePrice);
    const stock = Number(values.stock);
    const stockMin = Number(values.stockMin);
    if (!Number.isFinite(cost) || cost < 0 || !Number.isFinite(salePrice) || salePrice < 0) {
      setError("El costo y el precio deben ser números iguales o mayores que cero.");
      return;
    }
    if (!Number.isInteger(stock) || stock < 0 || !Number.isInteger(stockMin) || stockMin < 0) {
      setError("Las existencias y el stock mínimo deben ser números enteros iguales o mayores que cero.");
      return;
    }
    if (values.fulfillmentType === "on-demand" && (stock !== 0 || stockMin !== 0)) {
      setError("Los productos bajo pedido no manejan existencias físicas ni stock mínimo.");
      return;
    }
    if (stock !== (product?.stock ?? 0) && !values.stockChangeReason.trim()) {
      setError("Indica el motivo del cambio de existencias para registrarlo en el historial.");
      return;
    }

    const { stockChangeReason, ...draft } = values;
    setSaving(true);
    let saveError: string | null;
    try {
      saveError = await onSave({
      ...draft,
      reference: values.reference.trim(),
      name: values.name.trim(),
      category: values.category.trim(),
      cost,
      salePrice,
      stock,
      stockMin,
      }, stockChangeReason.trim(), imageFile);
    } catch {
      saveError = "No fue posible guardar la imagen. Comprueba el espacio disponible e inténtalo de nuevo.";
    } finally {
      setSaving(false);
    }
    if (saveError) {
      setError(saveError);
      return;
    }
    onOpenChange(false);
  };

  const handleImageChange = (file: File | undefined) => {
    if (!file) return;
    const allowedMimeTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    const extension = file.name.split(".").pop()?.toLocaleLowerCase("en");
    const allowedExtensions = ["jpg", "jpeg", "png", "webp"];
    if (!allowedExtensions.includes(extension ?? "") || (file.type && !allowedMimeTypes.includes(file.type))) {
      setError("Elige una imagen en formato JPG, JPEG, PNG o WEBP.");
      if (imageInputRef.current) imageInputRef.current.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("La imagen no puede superar los 5 MB.");
      if (imageInputRef.current) imageInputRef.current.value = "";
      return;
    }
    if (imagePreviewRef.current) URL.revokeObjectURL(imagePreviewRef.current);
    const previewUrl = URL.createObjectURL(file);
    imagePreviewRef.current = previewUrl;
    setImagePreviewUrl(previewUrl);
    setImageFile(file);
    if (imageInputRef.current) imageInputRef.current.value = "";
    setError("");
  };

  const handleImageRemove = () => {
    setImageFile(null);
    if (imagePreviewRef.current) URL.revokeObjectURL(imagePreviewRef.current);
    imagePreviewRef.current = null;
    setImagePreviewUrl(null);
    update("imageId", null);
    if (imageInputRef.current) imageInputRef.current.value = "";
  };

  const handleAddCategory = () => {
    const normalizedName = newCategory.trim();
    if (!normalizedName) {
      setManagerError("Escribe el nombre de la categoría.");
      return;
    }
    const addError = onCategoryAdd(normalizedName);
    if (addError) {
      setManagerError(addError);
      return;
    }
    update("category", normalizedName);
    setCategorySearch(normalizedName);
    setNewCategory("");
    setManagerError("");
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{product ? "Editar producto" : "Registrar producto"}</DialogTitle>
            <DialogDescription>Ingresa la información del producto. No se agregan registros de ejemplo.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className={fieldClassName}>
                Referencia <span className="text-error-500">*</span>
                <Input value={values.reference} onChange={(event) => update("reference", event.target.value)} maxLength={60} placeholder="Ej. REF-001" autoFocus />
              </label>
              <label className={fieldClassName}>
                Nombre del producto <span className="text-error-500">*</span>
                <Input value={values.name} onChange={(event) => update("name", event.target.value)} maxLength={120} placeholder="Nombre del producto" />
              </label>

              <div className={`${fieldClassName} sm:col-span-2`}>
                <span>Imagen del producto <span className="font-normal text-gray-400">(opcional)</span></span>
                <div className="flex flex-col gap-4 rounded-xl border border-dashed border-gray-300 p-4 sm:flex-row sm:items-center dark:border-gray-700">
                  <div className="grid size-28 shrink-0 place-items-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
                    {imagePreviewUrl ? <img src={imagePreviewUrl} alt="Vista previa de la imagen del producto" className="size-full object-cover" /> : <span className="text-xs font-normal text-gray-400">Sin imagen</span>}
                  </div>
                  <div className="flex flex-1 flex-col gap-2">
                    <p className="text-xs font-normal text-gray-500 dark:text-gray-400">Formatos JPG, JPEG, PNG o WEBP. Tamaño máximo: 5 MB.</p>
                    <input ref={imageInputRef} type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => handleImageChange(event.target.files?.[0])} aria-label="Seleccionar imagen del producto" />
                    <div className="flex flex-wrap gap-2">
                      <button type="button" onClick={() => imageInputRef.current?.click()} className="h-9 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white hover:bg-brand-600">{imagePreviewUrl ? "Cambiar imagen" : "Seleccionar imagen"}</button>
                      {imagePreviewUrl && <button type="button" onClick={handleImageRemove} className="h-9 rounded-lg border border-gray-300 px-3 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5">Eliminar imagen</button>}
                    </div>
                  </div>
                </div>
              </div>

              <div className={`${fieldClassName} relative`}>
                <label htmlFor="product-category-search">Categoría <span className="text-error-500">*</span></label>
                <div className="relative">
                  <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
                  <Input
                    id="product-category-search"
                    role="combobox"
                    aria-expanded={categoryPickerOpen}
                    aria-controls="product-category-options"
                    value={categoryPickerOpen ? categorySearch : values.category}
                    onFocus={() => { setCategorySearch(values.category); setCategoryPickerOpen(true); }}
                    onChange={(event) => { setCategorySearch(event.target.value); setCategoryPickerOpen(true); }}
                    onKeyDown={(event) => { if (event.key === "Escape") setCategoryPickerOpen(false); }}
                    placeholder="Buscar categoría"
                    className="ps-9"
                    autoComplete="off"
                  />
                </div>
                {categoryPickerOpen && (
                  <div className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-theme-lg dark:border-gray-700 dark:bg-gray-900">
                    <ul id="product-category-options" role="listbox" className="max-h-52 overflow-y-auto p-1.5">
                      {filteredCategories.map((category) => (
                        <li key={category} role="option" aria-selected={values.category === category}>
                          <button type="button" onClick={() => { update("category", category); setCategorySearch(category); setCategoryPickerOpen(false); }} className="w-full rounded-lg px-3 py-2 text-start text-sm text-gray-700 hover:bg-brand-50 hover:text-brand-700 dark:text-gray-300 dark:hover:bg-brand-500/10 dark:hover:text-brand-300">{category}</button>
                        </li>
                      ))}
                      {filteredCategories.length === 0 && <li className="px-3 py-2 text-sm text-gray-500">No hay categorías que coincidan.</li>}
                    </ul>
                    <div className="border-t border-gray-100 p-1.5 dark:border-gray-800">
                      <button type="button" onClick={() => { setCategoryPickerOpen(false); setCategoryManagerOpen(true); setManagerError(""); }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-start text-sm font-medium text-brand-600 hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-brand-500/10">
                        <PlusIcon className="size-4" /> Administrar categorías
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <label className={fieldClassName}>
                Estado del producto
                <select value={values.status} onChange={(event) => update("status", event.target.value as ProductFormValues["status"])} className={selectClassName}>
                  <option value="active">Activo</option>
                  <option value="inactive">Inactivo</option>
                </select>
              </label>

              <label className={fieldClassName}>
                Modalidad de disponibilidad
                <select value={values.fulfillmentType} onChange={(event) => handleFulfillmentChange(event.target.value as FulfillmentType)} className={selectClassName}>
                  <option value="physical">Disponible físicamente</option>
                  <option value="on-demand">Bajo pedido</option>
                </select>
              </label>
              <label className={fieldClassName}>
                Costo <span className="text-error-500">*</span>
                <Input type="number" min="0" step="0.01" value={values.cost} onChange={(event) => update("cost", event.target.value)} />
              </label>
              <label className={fieldClassName}>
                Precio de venta <span className="text-error-500">*</span>
                <Input type="number" min="0" step="0.01" value={values.salePrice} onChange={(event) => update("salePrice", event.target.value)} />
              </label>
              <label className={fieldClassName}>
                Existencias actuales <span className="text-error-500">*</span>
                <Input type="number" min="0" step="1" value={values.stock} onChange={(event) => update("stock", event.target.value)} readOnly={values.fulfillmentType === "on-demand"} />
              </label>
              <label className={fieldClassName}>
                Stock mínimo <span className="text-error-500">*</span>
                <Input type="number" min="0" step="1" value={values.stockMin} onChange={(event) => update("stockMin", event.target.value)} readOnly={values.fulfillmentType === "on-demand"} />
              </label>
              {Number(values.stock) !== (product?.stock ?? 0) && (
                <label className={`${fieldClassName} sm:col-span-2`}>
                  Motivo del ajuste de existencias <span className="text-error-500">*</span>
                  <Input value={values.stockChangeReason} onChange={(event) => update("stockChangeReason", event.target.value)} maxLength={160} placeholder="Ej. Conteo físico inicial o corrección de inventario" />
                </label>
              )}
            </div>

            {values.fulfillmentType === "on-demand" && <p className="rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-700 dark:bg-brand-500/10 dark:text-brand-300">Los productos bajo pedido se distinguen del inventario físico y no admiten movimientos de existencias.</p>}
            {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}

            <DialogFooter className="mx-0 mb-0 flex-col-reverse gap-2 p-0 pt-2 sm:flex-row">
              <button type="button" onClick={() => onOpenChange(false)} className="h-10 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5">Cancelar</button>
              <button type="submit" disabled={saving} className="h-10 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Guardando..." : product ? "Guardar cambios" : "Registrar producto"}</button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={categoryManagerOpen} onOpenChange={setCategoryManagerOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Administrar categorías</DialogTitle>
            <DialogDescription>Agrega una categoría para que quede disponible al registrar productos.</DialogDescription>
          </DialogHeader>
          <div className="flex gap-2">
            <Input value={newCategory} onChange={(event) => { setNewCategory(event.target.value); setManagerError(""); }} maxLength={60} placeholder="Nombre de la categoría" onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); handleAddCategory(); } }} />
            <button type="button" onClick={handleAddCategory} className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-lg bg-brand-500 px-3 text-sm font-medium text-white hover:bg-brand-600"><PlusIcon className="size-4" /> Agregar</button>
          </div>
          {managerError && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{managerError}</p>}
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">Categorías disponibles</p>
            <ul className="max-h-56 space-y-1 overflow-y-auto rounded-xl border border-gray-200 p-2 dark:border-gray-700">
              {categories.map((category) => <li key={category} className="rounded-lg px-3 py-2 text-sm text-gray-700 dark:text-gray-300">{category}</li>)}
            </ul>
          </div>
          <DialogFooter className="mx-0 mb-0 p-0 pt-1 sm:flex-row">
            <button type="button" onClick={() => setCategoryManagerOpen(false)} className="h-10 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white hover:bg-brand-600">Listo</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
