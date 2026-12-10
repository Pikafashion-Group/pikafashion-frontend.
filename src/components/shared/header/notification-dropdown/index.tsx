import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BellIcon, InboxIcon, XIcon } from "@/icons";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  subscribeToNotifications,
} from "./storage";
import type { NotificationItem } from "./types";

export default function NotificationDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    const refresh = () => setNotifications(getNotifications());
    refresh();
    return subscribeToNotifications(refresh);
  }, []);

  const unreadCount = notifications.filter((item) => !item.readAt).length;

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger
        render={
          <Button
            variant="outline"
            size="icon-lg"
            className="relative"
            aria-label="Mostrar notificaciones"
          >
            {unreadCount > 0 && (
              <span className="absolute -top-1 -end-2 z-10 grid min-h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-semibold leading-none text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
            {unreadCount > 0 && <span className="sr-only">{unreadCount} notificaciones sin leer</span>}
            <BellIcon className="size-auto!" />
          </Button>
        }
      />

      <DropdownMenuContent
        align="end"
        sideOffset={12}
        className="w-87.5 overflow-hidden p-3 sm:w-90.25 dark:bg-[#1E2635]"
      >
        <div className="flex items-center justify-between pb-3">
          <h5 className="text-title-sm font-semibold text-gray-800 dark:text-gray-200">
            Notificaciones {unreadCount > 0 && <span className="ms-1 text-xs font-medium text-brand-500">({unreadCount})</span>}
          </h5>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => setIsOpen(false)}
            className="size-"
            aria-label="Cerrar notificaciones"
          >
            <XIcon className="size-5" />
          </Button>
        </div>

        <DropdownMenuSeparator className="my-0" />

        {unreadCount > 0 && (
          <div className="flex justify-end py-2">
            <Button variant="ghost" size="sm" onClick={markAllNotificationsRead}>
              Marcar todas como leídas
            </Button>
          </div>
        )}

        <ScrollArea scrollbars="vertical" className="h-96">
          {notifications.length === 0 ? (
            <div className="flex h-full min-h-64 flex-col items-center justify-center px-5 text-center">
              <span className="mb-3 grid size-11 place-items-center rounded-full bg-brand-50 text-brand-500 dark:bg-brand-500/10 dark:text-brand-300">
                <InboxIcon className="size-5" />
              </span>
              <p className="text-sm font-semibold text-gray-800 dark:text-white/90">No tienes notificaciones</p>
              <p className="mt-1 max-w-64 text-xs leading-5 text-gray-500 dark:text-gray-400">
                Aquí aparecerán las novedades de tus pedidos, inventario, compras y finanzas
              </p>
            </div>
          ) : (
            <div className="flex flex-col pe-2">
              {notifications.map((item) => (
                <DropdownMenuItem
                  key={item.id}
                  render={<Link to={item.href} />}
                  onClick={() => markNotificationRead(item.id)}
                  className={`flex items-start gap-3 rounded-lg p-3 hover:bg-gray-100 dark:hover:bg-white/5 ${item.readAt ? "opacity-70" : "bg-brand-50/60 dark:bg-brand-500/5"}`}
                >
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand-500" aria-hidden="true" />
                  <span className="block min-w-0 flex-1 text-start">
                    <span className="block text-sm font-semibold text-gray-800 dark:text-white/90">{item.title}</span>
                    <span className="mt-0.5 block text-sm text-gray-500 dark:text-gray-400">{item.description}</span>
                    <time className="mt-1 block text-xs text-gray-400" dateTime={item.createdAt}>
                      {new Date(item.createdAt).toLocaleString("es-CO", { dateStyle: "short", timeStyle: "short" })}
                    </time>
                  </span>
                  {!item.readAt && <span className="sr-only">Sin leer</span>}
                </DropdownMenuItem>
              ))}
            </div>
          )}
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
