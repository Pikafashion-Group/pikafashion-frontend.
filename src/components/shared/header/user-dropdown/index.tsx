import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { useOwnerProfile } from "@/utils/owner-profile";
import { ChevronDownIcon, GearIcon, LockIcon, LogOutIcon, UserCircleIcon } from "@/icons";
import { cn } from "@/utils";
import { useState } from "react";
import { Link } from "react-router";

export default function UserDropdown() {
  const profile = useOwnerProfile();
  const [isOpen, setIsOpen] = useState(false);
  const initial = profile.name.trim().charAt(0).toUpperCase() || "M";

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger className="dropdown-toggle flex items-center text-gray-700 dark:text-gray-400">
        <span aria-hidden="true" className="me-3 grid size-11 place-items-center rounded-full bg-brand-100 text-base font-semibold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
          {initial}
        </span>
        <span className="me-1 block max-w-36 truncate text-sm font-medium">{profile.name}</span>
        <ChevronDownIcon className={cn("size-5 text-gray-500 duration-200 dark:text-gray-400", isOpen ? "rotate-180" : "rotate-0")} />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={12} className="w-64 p-3">
        <div className="px-3 py-2">
          <span className="block text-sm font-semibold text-gray-700 dark:text-gray-200">{profile.name}</span>
          <span className="mt-0.5 block text-xs text-gray-500 dark:text-gray-400">{profile.company}</span>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link to="/profile" />}>
          <UserCircleIcon className="size-5" /> Mi perfil
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link to="/settings" />}>
          <GearIcon className="size-5" /> Configuración
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link to="/settings/security" />}>
          <LockIcon className="size-5" /> Seguridad
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" render={<Link to="/signin" />}>
          <LogOutIcon className="size-5" /> Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
