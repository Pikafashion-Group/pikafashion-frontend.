import { Button } from "@/components/ui/button";
import { Link } from "react-router";

export default function ResetPasswordPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8 dark:border-gray-800 dark:bg-gray-900">
        <h1 className="mb-2 text-title-sm font-semibold text-gray-800 dark:text-white/90">
          Recuperación de contraseña
        </h1>
        <p className="mb-6 text-sm leading-6 text-gray-500 dark:text-gray-400">
          La recuperación de contraseña estará disponible cuando se integre el
          servicio de autenticación. Todavía no se envían correos ni se realizan
          cambios de contraseña desde esta página.
        </p>
        <Button
          className="w-full"
          size="lg"
          nativeButton={false}
          render={<Link to="/signin" />}
        >
          Volver al inicio de sesión
        </Button>
      </section>
    </main>
  );
}
