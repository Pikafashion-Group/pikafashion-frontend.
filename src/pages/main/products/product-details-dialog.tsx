import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Product } from "./types";
import ProductImage from "./product-image";

interface ProductDetailsDialogProps {
  product: Product | null;
  onOpenChange: (open: boolean) => void;
}

const numberFormat = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 2 });

export default function ProductDetailsDialog({ product, onOpenChange }: ProductDetailsDialogProps) {
  return (
    <Dialog open={Boolean(product)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {product && (
          <>
            <DialogHeader>
              <DialogTitle>Detalle del producto</DialogTitle>
              <DialogDescription>Información registrada en PikaGestión.</DialogDescription>
            </DialogHeader>
            <div className="flex justify-center">
              <ProductImage imageId={product.imageId} alt={product.name} className="size-40 rounded-xl sm:size-48" iconClassName="size-10" />
            </div>
            <dl className="grid grid-cols-1 gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2 dark:bg-white/5">
              <Detail label="Referencia" value={product.reference} />
              <Detail label="Nombre" value={product.name} />
              <Detail label="Categoría" value={product.category} />
              <Detail label="Estado" value={product.status === "active" ? "Activo" : "Inactivo"} />
              <Detail label="Modalidad" value={product.fulfillmentType === "on-demand" ? "Bajo pedido" : "Disponible físicamente"} />
              <Detail label="Costo" value={numberFormat.format(product.cost)} />
              <Detail label="Precio de venta" value={numberFormat.format(product.salePrice)} />
              <Detail label="Existencias" value={numberFormat.format(product.stock)} />
              <Detail label="Stock mínimo" value={numberFormat.format(product.stockMin)} />
              <Detail label="Última actualización" value={new Date(product.updatedAt).toLocaleString("es-CO")} />
            </dl>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-gray-800 dark:text-gray-100">{value}</dd>
    </div>
  );
}
