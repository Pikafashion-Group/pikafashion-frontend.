import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";

interface BusinessModuleProps {
  title: string;
  description: string;
}

export default function BusinessModule({ title, description }: BusinessModuleProps) {
  return (
    <div>
      <PageMeta title={`${title} | PikaGestión`} description={description} />
      <PageBreadcrumb pageTitle={title} />
      <section className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500 dark:text-gray-400">{description}</p>
        <div className="mt-6 rounded-xl border border-dashed border-brand-200 bg-brand-50/60 px-5 py-8 text-center dark:border-brand-500/30 dark:bg-brand-500/5">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-200">Este módulo se habilitará cuando se definan los datos y procesos de la empresa.</p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Por ahora no hay información operativa conectada.</p>
        </div>
      </section>
    </div>
  );
}
