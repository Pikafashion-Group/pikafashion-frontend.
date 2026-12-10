import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { BoxIcon, EyeIcon, PencilIcon, PlusIcon, SearchIcon, TrashBinIcon } from "@/icons";
import { useMemo, useState } from "react";
import { deleteProductFromCatalog, filterProducts, saveProductToCatalog } from "./operations";
import { getCategoryKey, normalizeCategories } from "./category-utils";
import { saveCatalog, useProductCatalog } from "./storage";
import ProductDetailsDialog from "./product-details-dialog";
import ProductFormDialog from "./product-form-dialog";
import ProductCatalogs from "./product-catalogs";
import ProductImage from "./product-image";
import { deleteProductImage, saveProductImage } from "./image-storage";
import type { Product, ProductFormValues, ProductStatus } from "./types";

type Feedback = { kind: "success" | "error"; message: string } | null;
type StatusFilter = "all" | ProductStatus;

const numberFormat = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 2 });

export default function ProductsPage() {
  const catalog = useProductCatalog();
  const { products, categories } = catalog;
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [formSession, setFormSession] = useState(0);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [pendingDeletion, setPendingDeletion] = useState<Product | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const visibleProducts = useMemo(
    () => filterProducts(products, { query: search, category: categoryFilter, status: statusFilter }),
    [products, search, categoryFilter, statusFilter],
  );

  const persist = (nextCatalog: typeof catalog) => {
    try {
      saveCatalog(nextCatalog);
      return true;
    } catch {
      setFeedback({ kind: "error", message: "No fue posible guardar los cambios en este navegador. Revisa el espacio disponible e inténtalo de nuevo." });
      return false;
    }
  };

  const openCreateForm = () => {
    setEditingProduct(null);
    setFormSession((current) => current + 1);
    setFeedback(null);
    setFormOpen(true);
  };

  const openEditForm = (product: Product) => {
    setEditingProduct(product);
    setFormSession((current) => current + 1);
    setFeedback(null);
    setFormOpen(true);
  };

  const handleSave = async (values: ProductFormValues, stockChangeReason: string, imageFile: File | null) => {
    let imageId = values.imageId ?? null;
    let newlySavedImageId: string | null = null;
    try {
      if (imageFile) {
        imageId = await saveProductImage(imageFile);
        newlySavedImageId = imageId;
      }
      const result = saveProductToCatalog(catalog, { ...values, imageId }, editingProduct, stockChangeReason);
      if (result.error || !result.catalog) {
        if (newlySavedImageId) await deleteProductImage(newlySavedImageId).catch(() => undefined);
        return result.error ?? "No fue posible preparar el producto.";
      }
      if (!persist(result.catalog)) {
        if (newlySavedImageId) await deleteProductImage(newlySavedImageId).catch(() => undefined);
        return "No fue posible guardar los cambios en este navegador.";
      }
      const previousImageId = editingProduct?.imageId ?? null;
      if (previousImageId && previousImageId !== imageId) {
        await deleteProductImage(previousImageId).catch(() => undefined);
      }
    } catch {
      if (newlySavedImageId) await deleteProductImage(newlySavedImageId).catch(() => undefined);
      return "No fue posible guardar la imagen del producto en este navegador.";
    }
    setFeedback({ kind: "success", message: editingProduct ? "Producto actualizado correctamente." : "Producto registrado correctamente." });
    return null;
  };

  const handleDelete = () => {
    if (!pendingDeletion) return;
    const removedProduct = pendingDeletion;
    if (persist(deleteProductFromCatalog(catalog, removedProduct.id))) {
      if (removedProduct.imageId) void deleteProductImage(removedProduct.imageId).catch(() => undefined);
      setFeedback({ kind: "success", message: `Se eliminó el producto ${removedProduct.reference}. El historial de movimientos se conservó.` });
      setPendingDeletion(null);
      if (viewingProduct?.id === removedProduct.id) setViewingProduct(null);
    }
  };

  const handleAddCategory = (category: string) => {
    if (categories.some((item) => getCategoryKey(item) === getCategoryKey(category))) {
      return "Esa categoría ya existe.";
    }
    try {
      saveCatalog({ ...catalog, categories: normalizeCategories([...categories, category]) });
      return null;
    } catch {
      return "No fue posible guardar la categoría en este navegador.";
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <PageMeta title="Productos | PikaGestión" description="Registro y consulta de productos de Pikafashion Group S.A.S." />
      <PageBreadcrumb pageTitle="Productos" />

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-4 sm:p-6 dark:border-gray-800 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-lg font-semibold text-gray-900 dark:text-white">Catálogo de productos</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Registra y administra el catálogo de la empresa.</p>
          </div>
          <Button onClick={openCreateForm} className="w-full sm:w-auto">
            <PlusIcon className="size-5" /> Registrar producto
          </Button>
        </div>

        {feedback && (
          <div role={feedback.kind === "error" ? "alert" : "status"} className={`mx-4 mt-4 rounded-lg px-4 py-3 text-sm sm:mx-6 ${feedback.kind === "success" ? "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-300" : "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300"}`}>
            {feedback.message}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-[minmax(220px,1fr)_220px_180px]">
          <label className="relative block">
            <span className="sr-only">Buscar por nombre o referencia</span>
            <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-gray-400" />
            <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por nombre o referencia" className="ps-10" />
          </label>
          <label>
            <span className="sr-only">Filtrar por categoría</span>
            <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="h-11 w-full rounded-[10px] border border-gray-300 bg-white px-3 text-sm text-gray-700 outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300">
              <option value="all">Todas las categorías</option>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Filtrar por estado</span>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as StatusFilter)} className="h-11 w-full rounded-[10px] border border-gray-300 bg-white px-3 text-sm text-gray-700 outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300">
              <option value="all">Todos los estados</option>
              <option value="active">Activo</option>
              <option value="inactive">Inactivo</option>
            </select>
          </label>
        </div>

        <div className="max-w-full overflow-x-auto">
          <Table className="min-w-[1220px]">
            <TableHeader className="border-y border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-white/3">
              <TableRow>
                <TableCell isHeader className="px-4 py-3 text-start text-xs font-semibold text-gray-500 dark:text-gray-400">Imagen</TableCell>
                {["Referencia", "Nombre", "Categoría", "Costo", "Precio de venta", "Existencias", "Stock mínimo", "Modalidad", "Estado", "Acciones"].map((heading) => (
                  <TableCell key={heading} isHeader className="px-4 py-3 text-start text-xs font-semibold text-gray-500 dark:text-gray-400">{heading}</TableCell>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
              {visibleProducts.map((product) => (
                <TableRow key={product.id} className="hover:bg-gray-50/70 dark:hover:bg-white/3">
                  <TableCell className="px-4 py-3"><ProductImage imageId={product.imageId} alt={product.name} className="size-12" /></TableCell>
                  <TableCell className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white/90">{product.reference}</TableCell>
                  <TableCell className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{product.name}</TableCell>
                  <TableCell className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{product.category}</TableCell>
                  <TableCell className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{numberFormat.format(product.cost)}</TableCell>
                  <TableCell className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{numberFormat.format(product.salePrice)}</TableCell>
                  <TableCell className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{numberFormat.format(product.stock)}</TableCell>
                  <TableCell className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{numberFormat.format(product.stockMin)}</TableCell>
                  <TableCell className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{product.fulfillmentType === "on-demand" ? "Bajo pedido" : "Físico"}</TableCell>
                  <TableCell className="px-4 py-3">
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${product.status === "active" ? "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-300" : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"}`}>
                      {product.status === "active" ? "Activo" : "Inactivo"}
                    </span>
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon-sm" aria-label={`Consultar ${product.name}`} title="Consultar detalles" onClick={() => setViewingProduct(product)}><EyeIcon className="size-4.5" /></Button>
                      <Button variant="ghost" size="icon-sm" aria-label={`Editar ${product.name}`} title="Editar producto" onClick={() => openEditForm(product)}><PencilIcon className="size-4.5" /></Button>
                      <Button variant="ghost" size="icon-sm" className="text-red-600 hover:text-red-700 dark:text-red-400" aria-label={`Eliminar ${product.name}`} title="Eliminar producto" onClick={() => { setFeedback(null); setPendingDeletion(product); }}><TrashBinIcon className="size-4.5" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {visibleProducts.length === 0 && (
                <TableRow>
                  <TableCell colSpan={11} className="px-4 py-14 text-center">
                    <div className="mx-auto flex max-w-md flex-col items-center">
                      <span className="grid size-12 place-items-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300"><BoxIcon className="size-6" /></span>
                      <p className="mt-3 text-sm font-semibold text-gray-800 dark:text-white">{products.length === 0 ? "Aún no hay productos registrados" : "No encontramos productos con esos filtros"}</p>
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{products.length === 0 ? "Registra el primer producto para comenzar tu catálogo." : "Prueba con otra búsqueda o cambia los filtros."}</p>
                      {products.length === 0 && <Button variant="outline" className="mt-4" onClick={openCreateForm}><PlusIcon /> Registrar producto</Button>}
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="border-t border-gray-100 px-4 py-3 text-xs text-gray-500 dark:border-gray-800 dark:text-gray-400">
          {visibleProducts.length} {visibleProducts.length === 1 ? "producto" : "productos"} {visibleProducts.length !== products.length && `de ${products.length}`}
        </div>
      </section>

      <ProductCatalogs />

      <ProductFormDialog
        key={`${editingProduct?.id ?? "new"}-${formSession}`}
        open={formOpen}
        product={editingProduct}
        categories={categories}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingProduct(null);
        }}
        onSave={handleSave}
        onCategoryAdd={handleAddCategory}
      />

      <ProductDetailsDialog product={viewingProduct} onOpenChange={(open) => { if (!open) setViewingProduct(null); }} />

      <Dialog open={Boolean(pendingDeletion)} onOpenChange={(open) => { if (!open) setPendingDeletion(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirmar eliminación</DialogTitle>
            <DialogDescription>
              ¿Seguro que quieres eliminar <strong className="font-semibold text-gray-800 dark:text-white">{pendingDeletion?.name}</strong>? Esta acción quitará el registro de este navegador.
            </DialogDescription>
          </DialogHeader>
          {feedback?.kind === "error" && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{feedback.message}</p>}
          <DialogFooter className="mx-0 mb-0 flex-col-reverse gap-2 p-0 pt-3 sm:flex-row">
            <Button variant="outline" onClick={() => setPendingDeletion(null)}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDelete}>Eliminar producto</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
