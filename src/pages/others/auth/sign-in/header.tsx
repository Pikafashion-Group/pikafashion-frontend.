import { cn } from "@/utils";
import { PikaFashionLogo } from "@/components/shared/pikafashion-logo";

export interface SignInHeaderProps {
  title?: string;
  description?: string;
  className?: string;
}

export default function SignInHeader({
  title = "Iniciar sesión",
  description = "Ingresa tu correo electrónico y contraseña para acceder",
  className,
}: SignInHeaderProps) {
  return (
    <div className={cn("mb-5 sm:mb-8", className)}>
      <div className="mb-5 flex justify-center sm:justify-start">
        <PikaFashionLogo size="auth" />
      </div>
      <h1 className="sm:text-title-md mb-2 text-title-sm font-semibold text-gray-800 dark:text-white/90">
        {title}
      </h1>
      <p className="text-sm text-gray-500 dark:text-gray-400">{description}</p>
    </div>
  );
}
