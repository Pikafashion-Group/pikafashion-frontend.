import {
  BoxIcon,
  CartIcon,
  DatabaseIcon,
  GearIcon,
  LayoutGridIcon,
} from "@/icons";
import type { NavItem } from "./types";

export const navItems: NavItem[] = [
  { icon: <LayoutGridIcon className="size-6" />, key: "dashboard", path: "/" },
  { icon: <BoxIcon className="size-6" />, key: "products", path: "/products" },
  { icon: <DatabaseIcon className="size-6" />, key: "inventory", path: "/inventory" },
  { icon: <CartIcon className="size-6" />, key: "orders", path: "/orders" },
  { icon: <GearIcon className="size-6" />, key: "settings", path: "/settings" },
];

export const othersItems: NavItem[] = [];
export const supportItems: NavItem[] = [];
