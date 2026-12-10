import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHeader, TableRow } from "@/components/ui/table";
import { BoxIcon, SearchIcon } from "@/icons";
import { useMemo, useState } from "react";
import { getInventoryState, recordInventoryMovement, type InventoryState } from "../products/operations";
import { saveCatalog, useProductCatalog } from "../products/storage";
import type { InventoryMovement, InventoryMovementType, Product } from "../products/types";
import MovementDialog from "./movement-dialog";
import ProductImage from "../products/product-image";

type InventoryFilter = "all" | InventoryState;
type Feedback = { kind: "success" | "error"; message: string } | null;

const stateLabels: Record<InventoryState, string> = {
  available: "Disponible",
  low: "Existencias bajas",
  out: "Agotado",
  "on-demand": "Bajo pedido",
  inactive: "Inactivo",
};

const stateStyles: Record<InventoryState, string> = {
  available: "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-300",
  low: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
  out: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300",
  "on-demand": "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300",
  inactive: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
};

export default function InventoryPage() {
  const catalog = useProductCatalog();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [stateFilter, setStateFilter] = useState<InventoryFilter>("all");
  const [movingProduct, setMovingProduct] = useState<Product | null>(null);
  const [movementSession, setMovementSession] = useState(0);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const lastMovements = useMemo(() => {
    const map = new Map<string, InventoryMovement>();
    for (const movement of catalog.movements) {
      const existing = map.get(movement.productId);
      if (!existing || movement.occurredAt > existing.occurredAt) map.set(movement.productId, movement);
    }
    return map;
  }, [catalog.movements]);

  const visibleProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("es");
    return catalog.products
      .filter((product) => {
        const matchesQuery = !normalizedQuery ||
          product.name.toLocaleLowerCase("es").includes(normalizedQuery) ||
          product.reference.toLocaleLowerCase("es").includes(normalizedQuery);
        const matchesCategory = category === "all" || product.category === category;
        const matchesState = stateFilter === "all" || getInventoryState(product) === stateFilter;
        return matchesQuery && matchesCategory && matchesState;
      })
      .sort((a, b) => a.name.localeCompare(b.name, "es"));
  }, [catalog.products, query, category, stateFilter]);

  const activePhysical = catalog.products.filter((product) => product.status === "active" && product.fulfillmentType === "physical");
  const totals = {
    products: catalog.products.length,
    available: activePhysical.filter((product) => getInventoryState(product) === "available").length,
    low: activePhysical.filter((product) => getInventoryState(product) === "low").length,
    out: activePhysical.filter((product) => getInventoryState(product) === "out").length,
    onDemand: catalog.products.filter((product) => product.fulfillmentType === "on-demand" && product.status === "active").length,
  };

  const persist = (nextCatalog: typeof catalog) => {
    try {
      saveCatalog(nextCatalog);
      return true;
    } catch {
      setFeedback({ kind: "error", message: "No fue posible guardar el movimiento en este navegador." });
      return false;
    }
  };

  const handleMovement = (type: InventoryMovementType, quantity: number, reason: string) => {
    if (!movingProduct) return "Selecciona un producto para registrar el movimiento.";
    const result = recordInventoryMovement(catalog, movingProduct.id, type, quantity, reason);
    if (result.error || !result.catalog) return result.error ?? "No fue posible preparar el movimiento.";
    if (!persist(result.catalog)) return "No fue posible guardar el movimiento en este navegador.";
    setFeedback({ kind: "success", message: `${type === "entry" ? "Entrada" : "Salida"} registrada para ${movingProduct.reference}. Las existencias quedaron actualizadas.` });
    return null;
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <PageMeta title="Inventario | PikaGestión" description="Existencias y movimientos de productos de Pikafashion Group S.A.S." />
      <PageBreadcrumb pageTitle="Inventario" />
      <div>
        <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Inventario</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Las existencias se comparten con Productos; aquí se registran entradas y salidas.</p>
      </div>

      {feedback && <div role={feedback.kind === "error" ? "alert" : "status"} className={`rounded-lg px-4 py-3 text-sm ${feedback.kind === "success" ? "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-300" : "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300"}`}>{feedback.message}</div>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <InventoryMetric label="Total de productos" value={totals.products} />
        <InventoryMetric label="Productos disponibles" value={totals.available} tone="green" />
        <InventoryMetric label="Existencias bajas" value={totals.low} tone="amber" />
        <InventoryMetric label="Productos agotados" value={totals.out} tone="red" />
        <InventoryMetric label="Bajo pedido" value={totals.onDemand} tone="purple" />
      </div>

      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
        <div className="border-b border-gray-100 p-4 sm:p-6 dark:border-gray-800">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Existencias por producto</h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Los productos bajo pedido no se cuentan como existencias físicas.</p>
        </div>
        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-[minmax(220px,1fr)_220px_220px]">
          <label className="relative block">
            <span className="sr-only">Buscar producto por nombre o referencia</span>
            <SearchIcon className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-gray-400" />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por nombre o referencia" className="ps-10" />
          </label>
          <label>
            <span className="sr-only">Filtrar por categoría</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)} className="h-11 w-full rounded-[10px] border border-gray-300 bg-white px-3 text-sm text-gray-700 outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300">
              <option value="all">Todas las categorías</option>
              {catalog.categories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Filtrar por estado del inventario</span>
            <select value={stateFilter} onChange={(event) => setStateFilter(event.target.value as InventoryFilter)} className="h-11 w-full rounded-[10px] border border-gray-300 bg-white px-3 text-sm text-gray-700 outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300">
              <option value="all">Todos los estados</option>
              {Object.entries(stateLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </div>

        <div className="max-w-full overflow-x-auto">
          <Table className="min-w-[1180px]">
            <TableHeader className="border-y border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-white/3">
              <TableRow>
                <TableCell isHeader className="px-4 py-3 text-start text-xs font-semibold text-gray-500 dark:text-gray-400">Imagen</TableCell>
                {["Referencia", "Nombre del producto", "Categoría", "Existencias actuales", "Stock mínimo", "Modalidad", "Estado del inventario", "Último movimiento", "Acciones"].map((label) => <TableCell key={label} isHeader className="px-4 py-3 text-start text-xs font-semibold text-gray-500 dark:text-gray-400">{label}</TableCell>)}
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
              {visibleProducts.map((product) => {
                const state = getInventoryState(product);
                const lastMovement = lastMovements.get(product.id);
                return (
                  <TableRow key={product.id} className="hover:bg-gray-50/70 dark:hover:bg-white/3">
                    <TableCell className="px-4 py-3"><ProductImage imageId={product.imageId} alt={product.name} className="size-12" /></TableCell>
                    <TableCell className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white/90">{product.reference}</TableCell>
                    <TableCell className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{product.name}</TableCell>
                    <TableCell className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{product.category}</TableCell>
                    <TableCell className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{product.fulfillmentType === "on-demand" ? "—" : product.stock}</TableCell>
                    <TableCell className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{product.fulfillmentType === "on-demand" ? "—" : product.stockMin}</TableCell>
                    <TableCell className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{product.fulfillmentType === "on-demand" ? "Bajo pedido" : "Físico"}</TableCell>
                    <TableCell className="px-4 py-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${stateStyles[state]}`}>{stateLabels[state]}</span></TableCell>
                    <TableCell className="px-4 py-3 text-xs text-gray-600 dark:text-gray-400">{lastMovement ? <><span className="block font-medium">{lastMovement.type === "entry" ? "Entrada" : "Salida"} · {formatDate(lastMovement.occurredAt)}</span><span className="mt-0.5 block max-w-48 truncate" title={lastMovement.reason}>{lastMovement.reason}</span></> : <span>Sin movimientos</span>}</TableCell>
                    <TableCell className="px-4 py-3">{product.fulfillmentType === "physical" ? <Button variant="outline" size="sm" onClick={() => { setFeedback(null); setMovementSession((current) => current + 1); setMovingProduct(product); }}>Registrar movimiento</Button> : <span className="text-xs text-gray-400">No aplica</span>}</TableCell>
                  </TableRow>
                );
              })}
              {visibleProducts.length === 0 && <TableRow><TableCell colSpan={10} className="px-4 py-14 text-center"><div className="mx-auto flex max-w-md flex-col items-center"><span className="grid size-12 place-items-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300"><BoxIcon className="size-6" /></span><p className="mt-3 text-sm font-semibold text-gray-800 dark:text-white">{catalog.products.length === 0 ? "Todavía no hay productos en el inventario" : "No hay productos que coincidan con los filtros"}</p><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{catalog.products.length === 0 ? "Registra un producto en Productos para que aparezca aquí automáticamente." : "Ajusta la búsqueda o selecciona otros filtros."}</p></div></TableCell></TableRow>}
            </TableBody>
          </Table>
        </div>
      </section>

      <MovementHistory movements={catalog.movements} />

      <MovementDialog
        key={`${movingProduct?.id ?? "closed"}-${movementSession}`}
        product={movingProduct}
        onOpenChange={(open) => { if (!open) setMovingProduct(null); }}
        onSave={handleMovement}
      />
    </div>
  );
}

function InventoryMetric({ label, value, tone = "gray" }: { label: string; value: number; tone?: "gray" | "green" | "amber" | "red" | "purple" }) {
  const iconStyles = {
    gray: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
    green: "bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-300",
    amber: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
    red: "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300",
    purple: "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300",
  };
  return <div className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 dark:border-gray-800 dark:bg-white/3"><span className={`grid size-10 place-items-center rounded-xl ${iconStyles[tone]}`}><BoxIcon className="size-5" /></span><p className="mt-4 text-sm text-gray-500 dark:text-gray-400">{label}</p><p className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">{value}</p></div>;
}

function MovementHistory({ movements }: { movements: InventoryMovement[] }) {
  const orderedMovements = [...movements].sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));
  return (
    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
      <div className="border-b border-gray-100 p-4 sm:p-6 dark:border-gray-800"><h2 className="text-lg font-semibold text-gray-900 dark:text-white">Historial de movimientos</h2><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">El historial se conserva aunque se elimine un producto.</p></div>
      <div className="max-w-full overflow-x-auto">
        <Table className="min-w-[780px]">
          <TableHeader className="border-y border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-white/3"><TableRow>{["Fecha", "Referencia", "Producto", "Movimiento", "Cantidad", "Motivo"].map((label) => <TableCell key={label} isHeader className="px-4 py-3 text-start text-xs font-semibold text-gray-500 dark:text-gray-400">{label}</TableCell>)}</TableRow></TableHeader>
          <TableBody className="divide-y divide-gray-100 dark:divide-gray-800">
            {orderedMovements.map((movement) => <TableRow key={movement.id}><TableCell className="px-4 py-3 text-xs text-gray-600 dark:text-gray-400">{formatDate(movement.occurredAt)}</TableCell><TableCell className="px-4 py-3 text-sm font-medium text-gray-800 dark:text-white/90">{movement.referenceAtMovement}</TableCell><TableCell className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{movement.productNameAtMovement}</TableCell><TableCell className="px-4 py-3 text-sm"><span className={movement.type === "entry" ? "font-medium text-green-700 dark:text-green-300" : "font-medium text-amber-700 dark:text-amber-300"}>{movement.type === "entry" ? "Entrada" : "Salida"}</span></TableCell><TableCell className="px-4 py-3 text-sm text-gray-700 dark:text-gray-300">{movement.quantity}</TableCell><TableCell className="max-w-xs px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{movement.reason}</TableCell></TableRow>)}
            {orderedMovements.length === 0 && <TableRow><TableCell colSpan={6} className="px-4 py-10 text-center text-sm text-gray-500 dark:text-gray-400">Los movimientos de existencias aparecerán aquí.</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" });
}
