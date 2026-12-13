"use client";

import { useEffect, useState } from "react";
import { Badge, PageHeader, StatCard } from "@/components/ui";
import { rolesApi, useAuthSession } from "@/lib/apiClient";
import {
  backendPermissions,
  initialRoleDefinitions,
  initialUsers,
  type RoleDefinition,
} from "@/lib/dashboardData";

const permissionGroups = [
  { group: "Users & Roles", items: backendPermissions.filter((p) => p.startsWith("users.") || p.startsWith("roles.")) },
  {
    group: "Multi-Vendor Sellers & Settlements",
    items: backendPermissions.filter((p) => p.startsWith("sellers.") || p.startsWith("settlements.")),
  },
  {
    group: "Digital Bullion, Offers & Concierge",
    items: backendPermissions.filter(
      (p) =>
        p.startsWith("digital-gold.") ||
        p.startsWith("offers.") ||
        p.startsWith("appointments.") ||
        p.startsWith("guides."),
    ),
  },
  { group: "Branches & Warehouses", items: backendPermissions.filter((p) => p.startsWith("branches.") || p.startsWith("warehouses.")) },
  { group: "Catalogue & Rates", items: backendPermissions.filter((p) => p.startsWith("categories.") || p.startsWith("products.") || p.startsWith("metal-rates.")) },
  { group: "Inventory & Audit", items: backendPermissions.filter((p) => p.startsWith("inventory.") || p.startsWith("audit.")) },
];

export function RolePermissionsView() {
  const auth = useAuthSession();
  const [roles, setRoles] = useState<RoleDefinition[]>(initialRoleDefinitions);
  const [selectedId, setSelectedId] = useState<string>("manager");
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleDesc, setNewRoleDesc] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (!auth) return;
    rolesApi
      .list()
      .then((res) => {
        const list = (res.roles ?? res.items ?? res.data ?? []) as Record<string, unknown>[];
        if (list.length > 0) {
          setRoles(
            list.map((r) => ({
              id: String(r._id ?? r.name),
              label: String(r.label ?? r.name),
              description: r.isSystem ? "Built-in system role" : "Custom jewellery operations role",
              isSystem: Boolean(r.isSystem),
              permissions: Array.isArray(r.permissions) ? (r.permissions as string[]) : [],
            })),
          );
        }
      })
      .catch(() => {});
  }, [auth]);

  const selected = roles.find((r) => r.id === selectedId) ?? roles[0];
  const isWildcard = selected.permissions.includes("*");

  const togglePermission = (permission: string) => {
    if (isWildcard) return;
    setRoles((prev) =>
      prev.map((role) => {
        if (role.id !== selected.id) return role;
        const exists = role.permissions.includes(permission);
        return {
          ...role,
          permissions: exists ? role.permissions.filter((p) => p !== permission) : [...role.permissions, permission],
        };
      }),
    );
  };

  const handleCreateRole = (event: React.FormEvent) => {
    event.preventDefault();
    if (!newRoleName.trim()) return;
    const id = newRoleName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    const created: RoleDefinition = {
      id,
      label: newRoleName.trim(),
      description: newRoleDesc.trim() || "Custom jewellery operations role.",
      isSystem: false,
      permissions: ["inventory.read", "warehouses.read"],
    };
    setRoles((prev) => [...prev, created]);
    setSelectedId(created.id);
    setNewRoleName("");
    setNewRoleDesc("");
    setAdding(false);
  };

  return (
    <>
      <PageHeader
        title="Role & Permissions"
        subtitle="Fine-grained RBAC matrix aligned with the backend permission model"
        badge={`${roles.length} roles`}
        actions={
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-dark"
          >
            {adding ? "Cancel" : "+ Create Role"}
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Defined Roles" value={`${roles.length}`} hint="Admin & Operations Manager" />
        <StatCard label="Permission Keys" value={`${backendPermissions.length}`} hint="enforced by API middleware" />
        <StatCard label="Assigned Accounts" value={`${initialUsers.length}`} hint="mapped across branches" />
      </div>

      {adding && (
        <form onSubmit={handleCreateRole} className="card mt-4 border-primary/40">
          <h2 className="card-title">Create Custom Role</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              required
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              placeholder="Role name (e.g. Showroom Cashier)"
              className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm outline-none focus:border-primary"
            />
            <input
              type="text"
              value={newRoleDesc}
              onChange={(e) => setNewRoleDesc(e.target.value)}
              placeholder="Short responsibility summary"
              className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm outline-none focus:border-primary sm:col-span-2"
            />
          </div>
          <div className="mt-3 flex justify-end">
            <button type="submit" className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-dark">
              Add Role
            </button>
          </div>
        </form>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <section className="card lg:col-span-4">
          <h2 className="card-title mb-3">Roles</h2>
          <ul className="space-y-1.5">
            {roles.map((role) => {
              const memberCount = initialUsers.filter((u) => u.role === role.id).length;
              const active = role.id === selected.id;
              return (
                <li key={role.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(role.id)}
                    className={`w-full rounded-xl border p-3 text-left transition-colors ${
                      active ? "border-primary bg-tint/60" : "border-line bg-white hover:bg-canvas"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold">{role.label}</span>
                      <Badge tone={role.permissions.includes("*") ? "gold" : "slate"}>
                        {role.permissions.includes("*") ? "All (*)" : `${role.permissions.length} perms`}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted">{role.description}</p>
                    <p className="mt-1.5 text-[11px] text-primary-dark">{memberCount} assigned users</p>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="card lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-4">
            <div>
              <h2 className="text-base font-semibold">{selected.label} Permissions</h2>
              <p className="mt-0.5 text-xs text-muted">{selected.description}</p>
            </div>
            {isWildcard && <Badge tone="gold">Wildcard Admin Access (*)</Badge>}
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {permissionGroups.map((group) => (
              <div key={group.group} className="rounded-xl border border-line bg-canvas/40 p-4">
                <h3 className="text-xs font-semibold tracking-wider text-primary-dark uppercase">{group.group}</h3>
                <ul className="mt-3 space-y-2.5">
                  {group.items.map((perm) => {
                    const checked = isWildcard || selected.permissions.includes(perm);
                    return (
                      <li key={perm}>
                        <label className={`flex items-center gap-2.5 text-sm ${isWildcard ? "opacity-75" : "cursor-pointer"}`}>
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={isWildcard}
                            onChange={() => togglePermission(perm)}
                            className="h-4 w-4 accent-primary"
                          />
                          <span className="font-mono text-xs">{perm}</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
