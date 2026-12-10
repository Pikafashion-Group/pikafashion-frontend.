import type { NewNotification, NotificationItem } from "./types";

const STORAGE_KEY = "pikagestion.notifications.v1";
const CHANGE_EVENT = "pikagestion:notifications-changed";

function readStoredNotifications(): NotificationItem[] {
  if (typeof window === "undefined") return [];
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is NotificationItem =>
      Boolean(item && typeof item.id === "string" && typeof item.dedupeKey === "string" &&
        typeof item.title === "string" && typeof item.description === "string" &&
        typeof item.href === "string" && typeof item.createdAt === "string" &&
        typeof item.type === "string" &&
        (item.readAt === null || typeof item.readAt === "string") &&
        ["inventory", "orders", "purchases", "finance"].includes(item.category)),
    );
  } catch {
    return [];
  }
}

function save(notifications: NotificationItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function getNotifications() {
  return readStoredNotifications().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function subscribeToNotifications(onChange: () => void) {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Guarda una sola vez cada evento real del módulo según su clave de deduplicación. */
export function publishNotification(notification: NewNotification) {
  if (!notification.href.startsWith("/") || notification.href.startsWith("//")) return false;
  const current = readStoredNotifications();
  if (current.some((item) => item.dedupeKey === notification.dedupeKey)) return false;
  save([
    {
      ...notification,
      id: globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      createdAt: new Date().toISOString(),
      readAt: null,
    },
    ...current,
  ]);
  return true;
}

export function markNotificationRead(id: string) {
  save(readStoredNotifications().map((item) => item.id === id ? { ...item, readAt: item.readAt ?? new Date().toISOString() } : item));
}

export function markAllNotificationsRead() {
  const readAt = new Date().toISOString();
  save(readStoredNotifications().map((item) => ({ ...item, readAt: item.readAt ?? readAt })));
}
