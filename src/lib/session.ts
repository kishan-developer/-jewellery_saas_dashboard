"use client";

import { useSyncExternalStore } from "react";
import { useAuthSession } from "./apiClient";
import { getRoleConfig, type Role } from "./navigation";

function persisted(key: string) {
  const listeners = new Set<() => void>();
  const read = () => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    window.addEventListener("storage", listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", listener);
    };
  };
  return {
    use: () => useSyncExternalStore(subscribe, read, () => null),
    set(value: string) {
      try {
        window.localStorage.setItem(key, value);
      } catch {}
      listeners.forEach((listener) => listener());
    },
  };
}

const collapsedStore = persisted("dashboard.sidebar-collapsed");

export function getAuthRoleName(role?: { name?: string } | string | null): string | null {
  if (!role) return null;
  return typeof role === "string" ? role : (role.name ?? null);
}

/**
 * Active role is derived strictly from the authenticated Backend API user.
 */
export const useRole = (): Role => {
  const auth = useAuthSession();
  return getRoleConfig(getAuthRoleName(auth?.user.role));
};

export const useSidebarCollapsed = () => collapsedStore.use() === "1";
export const setSidebarCollapsed = (collapsed: boolean) => collapsedStore.set(collapsed ? "1" : "0");
