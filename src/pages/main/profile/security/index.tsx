import { Card } from "@/components/ui/card";
import { KeyIcon, LockIcon } from "@/icons";

const securityOptions = [
  {
    title: "Cambiar contraseña",
    description: "La actualización de contraseña estará disponible cuando se conecte el servicio de autenticación.",
    Icon: KeyIcon,
  },
  {
    title: "Verificación en dos pasos",
    description: "La configuración de verificación en dos pasos estará disponible cuando exista soporte de autenticación en el servidor.",
    Icon: LockIcon,
  },
];

export default function SecuritySection() {
  return (
    <section className="space-y-5">
      <div>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white">Seguridad</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Las opciones de seguridad requieren una conexión de autenticación.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {securityOptions.map(({ title, description, Icon }) => (
          <Card key={title} className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 dark:border-gray-800 dark:bg-white/3">
            <div className="flex items-start gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300"><Icon className="size-5" /></span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-gray-900 dark:text-white">{title}</h2>
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">Pendiente de implementación</span>
                </div>
                <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">{description}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
