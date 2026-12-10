import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircleIcon } from "@/icons";
import { Link } from "react-router";

export default function SuccessAlert() {
  return (
    <div className="space-y-4">
      <Alert variant="success" className="p-4">
        <CheckCircleIcon className="size-5" />
        <AlertTitle>Mensaje de éxito</AlertTitle>
        <AlertDescription>
          <p>Revisa la información antes de continuar.</p>
          <Link
            to="/"
            className="mt-3 inline-block text-sm font-medium text-gray-500 underline dark:text-gray-400"
          >
            Más información
          </Link>
        </AlertDescription>
      </Alert>

      <Alert variant="success" className="p-4">
        <CheckCircleIcon className="size-5" />
        <AlertTitle>Mensaje de éxito</AlertTitle>
        <AlertDescription>
          Revisa la información antes de continuar.
        </AlertDescription>
      </Alert>
    </div>
  );
}
