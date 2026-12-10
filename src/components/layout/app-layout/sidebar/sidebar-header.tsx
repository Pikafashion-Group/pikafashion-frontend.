import { PikaFashionLogo } from "@/components/shared/pikafashion-logo";
import { SidebarHeader } from "@/components/ui/sidebar";
import { Link } from "react-router";

interface AppSidebarHeaderProps {
  showContent: boolean;
}

export default function AppSidebarHeader({ showContent }: AppSidebarHeaderProps) {
  return (
    <SidebarHeader className="px-4 py-4 sm:px-5 sm:py-5">
      <Link
        to="/"
        aria-label="Ir al panel principal de PikaFashion Group"
        className="flex min-h-16 w-full items-center justify-center"
      >
        <PikaFashionLogo size={showContent ? "sidebar" : "compact"} />
      </Link>
    </SidebarHeader>
  );
}
