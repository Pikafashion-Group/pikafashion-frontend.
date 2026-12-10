import { PageBreadcrumb } from "@/components/shared/page-breadcrumb";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/contexts/theme-context";
import { defaultOwnerProfile, saveOwnerProfile, useOwnerProfile } from "@/utils/owner-profile";
import { Link, useLocation } from "react-router";
import { useState } from "react";
import SecuritySection from "./security";

const tabClass = "flex-1 rounded-lg px-4 py-2.5 text-center text-sm font-medium transition-colors sm:flex-none";

export default function SettingsPage() {
  const profile = useOwnerProfile();
  const [form, setForm] = useState(profile);
  const [saved, setSaved] = useState(false);
  const { pathname } = useLocation();
  const { themeMode, setThemeMode } = useTheme();
  const isSecurityPage = pathname === "/settings/security";

  const updateField = (field: "name" | "company", value: string) => {
    setSaved(false);
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSave = () => {
    saveOwnerProfile({
      name: form.name.trim() || defaultOwnerProfile.name,
      company: form.company.trim() || defaultOwnerProfile.company,
    });
    setSaved(true);
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <PageMeta
        title={`${isSecurityPage ? "Seguridad" : "Configuración"} | PikaGestión`}
        description="Configuración y seguridad de Pikafashion Group S.A.S."
      />
      <PageBreadcrumb pageTitle="Configuración" />

      <nav role="tablist" aria-label="Secciones de configuración" className="flex w-full gap-2 rounded-xl bg-gray-100 p-1.5 sm:w-fit dark:bg-gray-800">
        <Link
          to="/settings"
          role="tab"
          aria-selected={!isSecurityPage}
          className={`${tabClass} ${!isSecurityPage ? "bg-brand-500 text-white shadow-theme-xs" : "text-gray-600 hover:bg-white hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white"}`}
        >
          Configuración
        </Link>
        <Link
          to="/settings/security"
          role="tab"
          aria-selected={isSecurityPage}
          className={`${tabClass} ${isSecurityPage ? "bg-brand-500 text-white shadow-theme-xs" : "text-gray-600 hover:bg-white hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white"}`}
        >
          Seguridad
        </Link>
      </nav>

      {isSecurityPage ? (
        <SecuritySection />
      ) : (
        <div className="space-y-6">
          <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 lg:p-7 dark:border-gray-800 dark:bg-white/3">
            <div className="mb-6">
              <h1 className="text-lg font-semibold text-gray-900 dark:text-white">Datos de la propietaria</h1>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Administra la información general de Pikafashion Group S.A.S.</p>
            </div>
            <div className="grid max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2">
              <label className="flex flex-col gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                Nombre de la propietaria
                <Input value={form.name} onChange={(event) => updateField("name", event.target.value)} autoComplete="name" />
              </label>
              <label className="flex flex-col gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                Nombre de la empresa
                <Input value={form.company} onChange={(event) => updateField("company", event.target.value)} autoComplete="organization" />
              </label>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button onClick={handleSave}>Guardar cambios</Button>
              {saved && <span role="status" className="text-sm text-green-600 dark:text-green-400">Cambios guardados en este navegador.</span>}
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 lg:p-7 dark:border-gray-800 dark:bg-white/3">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Preferencias generales</h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_240px] sm:items-center">
              <div>
                <h3 className="text-sm font-medium text-gray-800 dark:text-gray-200">Apariencia</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Selecciona el tema visual de PikaGestión.</p>
              </div>
              <select
                aria-label="Tema de la interfaz"
                value={themeMode}
                onChange={(event) => setThemeMode(event.target.value as "light" | "dark" | "auto")}
                className="h-11 w-full rounded-[10px] border border-gray-300 bg-white px-3 text-sm text-gray-800 outline-none focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90"
              >
                <option value="light">Claro</option>
                <option value="dark">Oscuro</option>
                <option value="auto">Automático</option>
              </select>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export function MyProfilePage() {
  const profile = useOwnerProfile();
  const initial = profile.name.trim().charAt(0).toUpperCase() || "M";

  return (
    <div className="mx-auto w-full max-w-7xl">
      <PageMeta title="Mi perfil | PikaGestión" description="Perfil de la propietaria de Pikafashion Group S.A.S." />
      <PageBreadcrumb pageTitle="Mi perfil" />
      <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7 dark:border-gray-800 dark:bg-white/3">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <span aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-full bg-brand-100 text-2xl font-semibold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">{initial}</span>
          <div>
            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">{profile.name}</h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Propietaria</p>
          </div>
        </div>
        <div className="mt-7 border-t border-gray-100 pt-5 dark:border-gray-800">
          <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400">Empresa</h2>
          <p className="mt-1 text-base font-medium text-gray-900 dark:text-white">{profile.company}</p>
        </div>
        <div className="mt-6">
          <Button render={<Link to="/settings" />}>Editar datos en Configuración</Button>
        </div>
      </section>
    </div>
  );
}
