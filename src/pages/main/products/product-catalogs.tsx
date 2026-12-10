import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { DownloadIcon, FileIcon, PlusIcon, TrashBinIcon, UploadIcon } from "@/icons";
import { useEffect, useState } from "react";
import { deleteProductCatalog, getProductCatalogUrl, listProductCatalogs, MAX_CATALOG_SIZE_BYTES, saveProductCatalog, toUserMessage, updateProductCatalogDetails, type ProductPdfCatalog } from "./catalogs-api";

const CATEGORIES = ["Juguetes íntimos", "Lencería"];

export default function ProductCatalogs() {
  const [catalogs, setCatalogs] = useState<ProductPdfCatalog[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<ProductPdfCatalog | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");

  const refresh = async () => setCatalogs(await listProductCatalogs());
  useEffect(() => { void refresh().catch((error: unknown) => setMessage(toUserMessage(error))).finally(() => setLoading(false)); }, []);

  const startForm = (catalog?: ProductPdfCatalog) => {
    setEditing(catalog ?? null);
    setName(catalog?.name ?? "");
    setCategory(catalog?.category ?? CATEGORIES[0]);
    setFile(null);
    setMessage("");
    setOpen(true);
  };

  const chooseFile = (selected: File | undefined) => {
    setMessage("");
    if (!selected) { setFile(null); return; }
    if (selected.type !== "application/pdf" || !selected.name.toLocaleLowerCase().endsWith(".pdf")) { setFile(null); setMessage("Selecciona un archivo PDF."); return; }
    if (selected.size > MAX_CATALOG_SIZE_BYTES) { setFile(null); setMessage("El PDF no puede superar los 50 MB."); return; }
    setFile(selected);
  };

  const save = async () => {
    if (!name.trim()) { setMessage("Escribe el nombre del catálogo."); return; }
    if (!file && !editing) { setMessage("Selecciona el archivo PDF del catálogo."); return; }
    if (file && file.size > MAX_CATALOG_SIZE_BYTES) { setMessage("El PDF no puede superar los 50 MB."); return; }
    setSaving(true);
    try {
      if (file) await saveProductCatalog(file, name.trim(), category, editing?.id);
      else if (editing && (editing.name !== name.trim() || editing.category !== category)) {
        // Los cambios solo de metadatos reutilizan el PDF actual sin cargar un reemplazo.
        await updateProductCatalogDetails(editing.id, name.trim(), category);
      }
      await refresh(); setOpen(false); setMessage("");
    } catch (error) { setMessage(toUserMessage(error)); }
    finally { setSaving(false); }
  };

  const openCatalog = async (catalog: ProductPdfCatalog, download = false) => {
    try {
      const url = await getProductCatalogUrl(catalog.id);
      if (download) { const link = document.createElement("a"); link.href = url; link.download = `${catalog.name}.pdf`; link.target = "_blank"; link.click(); }
      else setPreviewUrl(url);
    } catch (error) { setMessage(toUserMessage(error)); }
  };

  const remove = async (catalog: ProductPdfCatalog) => {
    if (!window.confirm(`¿Eliminar el catálogo «${catalog.name}»?`)) return;
    try { await deleteProductCatalog(catalog.id); await refresh(); setMessage(""); }
    catch (error) { setMessage(toUserMessage(error)); }
  };

  return <>
    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
      <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6 dark:border-gray-800">
        <div><h2 className="text-lg font-semibold text-gray-900 dark:text-white">Catálogos PDF</h2><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Juguetes íntimos y lencería. Los archivos se administran por separado de los productos registrados.</p></div>
        <Button onClick={() => startForm()} className="w-full sm:w-auto"><PlusIcon /> Cargar catálogo</Button>
      </div>
      {message && <p role="alert" className="mx-4 mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 sm:mx-6 dark:bg-red-500/10 dark:text-red-300">{message}</p>}
      {loading ? <p className="p-6 text-sm text-gray-500">Cargando catálogos…</p> : catalogs.length ? <ul className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">{catalogs.map((catalog) => <li key={catalog.id} className="rounded-xl border border-gray-200 p-4 dark:border-gray-800">
        <div className="flex items-start gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-300"><FileIcon className="size-5" /></span><div className="min-w-0 flex-1"><p className="truncate font-medium text-gray-800 dark:text-white">{catalog.name}</p><p className="text-sm text-gray-500 dark:text-gray-400">{catalog.category}</p><p className="mt-1 text-xs text-gray-400">Cargado el {new Date(catalog.uploadedAt).toLocaleDateString("es-CO")}</p></div></div>
        <div className="mt-4 flex flex-wrap gap-2"><Button size="sm" variant="outline" onClick={() => void openCatalog(catalog)}>Abrir</Button><Button size="sm" variant="outline" onClick={() => void openCatalog(catalog, true)}><DownloadIcon /> Descargar</Button><Button size="sm" variant="ghost" onClick={() => startForm(catalog)}><UploadIcon /> Reemplazar</Button><Button size="icon-sm" variant="ghost" aria-label={`Eliminar ${catalog.name}`} onClick={() => void remove(catalog)}><TrashBinIcon className="size-4 text-red-500" /></Button></div>
      </li>)}</ul> : <p className="p-6 text-sm text-gray-500 dark:text-gray-400">Aún no hay catálogos PDF cargados.</p>}
    </section>

    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="sm:max-w-lg"><DialogHeader><DialogTitle>{editing ? "Reemplazar catálogo" : "Cargar catálogo PDF"}</DialogTitle><DialogDescription>El catálogo se guarda de forma independiente; sus páginas no crean productos.</DialogDescription></DialogHeader>
      <div className="space-y-4"><label className="block space-y-1.5"><span className="text-sm font-medium">Nombre</span><Input value={name} maxLength={120} onChange={(event) => setName(event.target.value)} placeholder="Ej. Catálogo de juguetes" /></label><label className="block space-y-1.5"><span className="text-sm font-medium">Categoría</span><select value={category} onChange={(event) => setCategory(event.target.value)} className="h-11 w-full rounded-[10px] border border-gray-300 bg-white px-3 text-sm dark:border-gray-700 dark:bg-gray-900">{CATEGORIES.map((item) => <option key={item}>{item}</option>)}</select></label><label className="block space-y-1.5"><span className="text-sm font-medium">Archivo PDF {editing && "(opcional para reemplazar)"}</span><Input type="file" accept="application/pdf,.pdf" onChange={(event) => chooseFile(event.target.files?.[0])} /><span className="text-xs text-gray-500">PDF, máximo 50 MB. {file?.name ?? (editing ? "Conserva el archivo actual si no seleccionas otro." : "")}</span></label></div>
      {message && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{message}</p>}{saving && file && <p role="status" className="text-sm text-brand-600 dark:text-brand-300">Subiendo…</p>}<DialogFooter><Button variant="outline" disabled={saving} onClick={() => setOpen(false)}>Cancelar</Button><Button disabled={saving} onClick={() => void save()}>{saving ? file ? "Subiendo…" : "Guardando…" : editing ? "Guardar cambios" : "Cargar catálogo"}</Button></DialogFooter>
    </DialogContent></Dialog>
    <Dialog open={Boolean(previewUrl)} onOpenChange={(value) => { if (!value) setPreviewUrl(""); }}><DialogContent className="grid-rows-[auto_minmax(0,1fr)] h-[90dvh] max-w-5xl p-3 sm:p-5"><DialogHeader><DialogTitle>Vista previa del catálogo</DialogTitle></DialogHeader>{previewUrl && <iframe title="Vista previa del catálogo PDF" src={previewUrl} className="h-full min-h-[480px] w-full rounded-lg border border-gray-200 dark:border-gray-700" />}</DialogContent></Dialog>
  </>;
}
