import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useState, type FormEvent } from "react";
import type { InventoryMovementType, Product } from "../products/types";

interface MovementDialogProps {
  product: Product | null;
  onOpenChange: (open: boolean) => void;
  onSave: (type: InventoryMovementType, quantity: number, reason: string) => string | null;
}

export default function MovementDialog({ product, onOpenChange, onSave }: MovementDialogProps) {
  const [type, setType] = useState<InventoryMovementType>("entry");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const open = Boolean(product);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedQuantity = Number(quantity);
    if (!quantity.trim() || !Number.isInteger(parsedQuantity) || parsedQuantity <= 0) {
      setError("Ingresa una cantidad entera mayor que cero.");
      return;
    }
    if (!reason.trim()) {
      setError("El motivo del movimiento es obligatorio.");
      return;
    }
    const saveError = onSave(type, parsedQuantity, reason.trim());
    if (saveError) {
      setError(saveError);
      return;
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Registrar movimiento de inventario</DialogTitle>
          <DialogDescription>{product ? `${product.reference} · ${product.name} · Existencias actuales: ${product.stock}` : "Selecciona un producto desde el inventario."}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
            Tipo de movimiento
            <select value={type} onChange={(event) => { setType(event.target.value as InventoryMovementType); setError(""); }} className="h-11 w-full rounded-[10px] border border-gray-300 bg-white px-3 text-sm text-gray-800 outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90">
              <option value="entry">Entrada</option>
              <option value="exit">Salida</option>
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
            Cantidad
            <Input type="number" min="1" step="1" value={quantity} onChange={(event) => { setQuantity(event.target.value); setError(""); }} placeholder="Cantidad de unidades" />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700 dark:text-gray-300">
            Motivo <span className="text-error-500">*</span>
            <Input value={reason} onChange={(event) => { setReason(event.target.value); setError(""); }} maxLength={160} placeholder={type === "entry" ? "Ej. Compra o devolución" : "Ej. Venta o merma"} />
          </label>
          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
          <DialogFooter className="mx-0 mb-0 flex-col-reverse gap-2 p-0 pt-2 sm:flex-row">
            <button type="button" onClick={() => onOpenChange(false)} className="h-10 rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5">Cancelar</button>
            <button type="submit" className="h-10 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white hover:bg-brand-600">Guardar movimiento</button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
