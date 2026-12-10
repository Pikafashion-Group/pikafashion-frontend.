import { cn } from "@/utils";

type LogoSize = "sidebar" | "compact" | "dashboard" | "auth";

const sizeClasses: Record<LogoSize, string> = {
  sidebar: "w-36 sm:w-40",
  compact: "w-10",
  dashboard: "w-32 sm:w-40",
  auth: "w-28 sm:w-32",
};

interface PikaFashionLogoProps {
  size?: LogoSize;
  className?: string;
}

export function PikaFashionLogo({ size = "sidebar", className }: PikaFashionLogoProps) {
  return (
    <img
      src="/images/logo/pikafashion-group.png"
      alt="PikaFashion Group"
      className={cn("h-auto max-w-full object-contain", sizeClasses[size], className)}
    />
  );
}
