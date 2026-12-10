import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { OctagonAlertIcon } from "@/icons";
import { Link } from "react-router";

export default function ErrorAlert() {
  return (
    <div className="space-y-4">
      <Alert variant="destructive" className="p-4">
        <OctagonAlertIcon className="size-5" />
        <AlertTitle>Mensaje de error</AlertTitle>
        <AlertDescription>
          <p>Ocurrió un error. Revisa la información e inténtalo de nuevo.</p>
          <Link
            to="/"
            className="mt-3 inline-block text-sm font-medium text-gray-500 underline dark:text-gray-400"
          >
            Más información
          </Link>
        </AlertDescription>
      </Alert>

      <Alert variant="destructive" className="p-4">
        <OctagonAlertIcon className="size-5" />
        <AlertTitle>Mensaje de error</AlertTitle>
        <AlertDescription>
          Ocurrió un error. Revisa la información e inténtalo de nuevo.
        </AlertDescription>
      </Alert>
    </div>
  );
}
