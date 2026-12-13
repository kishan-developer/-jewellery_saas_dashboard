"use client";

import { useEffect, useState } from "react";
import { Badge, PageHeader, StatCard } from "@/components/ui";
import { useAuthSession, usersApi } from "@/lib/apiClient";
import {
  branchesData,
  initialUsers,
  type ManagedUser,
  roleLabels,
  type UserRoleKey,
  type UserStatus,
} from "@/lib/dashboardData";
import { formatDate } from "@/lib/format";

type UserPreset = "all" | "managers" | "sellers";

const presetConfig: Record<
  UserPreset,
  { title: string; subtitle: string; defaultRole: UserRoleKey; filter: (user: ManagedUser) => boolean }
> = {
  all: {
    title: "All Users",
    subtitle: "Manage Super Admin, Partner Seller, Operations Manager, and Customer accounts",
    defaultRole: "manager",
    filter: () => true,
  },
  managers: {
    title: "Managers",
    subtitle: "Branch and marketplace operations managers",
    defaultRole: "manager",
    filter: (u) => u.role === "manager",
  },
  sellers: {
    title: "Seller Accounts",
    subtitle: "Verified partner jeweller portal accounts across India",
    defaultRole: "seller",
    filter: (u) => u.role === "seller",
  },
};

const statusTone: Record<UserStatus, "green" | "amber" | "red"> = {
  Active: "green",
  Invited: "amber",
  Suspended: "red",
};

const allBranchOptions = ["All Branches", ...branchesData.map((b) => b.name), "Online Store"];

export function UserManagementView({ preset = "all" }: { preset?: UserPreset }) {
  const auth = useAuthSession();
  const config = presetConfig[preset];
  const [users, setUsers] = useState<ManagedUser[]>(initialUsers);

  useEffect(() => {
    if (!auth) return;
    usersApi
      .list("?limit=100")
      .then((res) => {
        if (res.items?.length) {
          setUsers(
            res.items.map((u) => {
              const roleObj = (u.role as Record<string, unknown> | null) ?? {};
              const branchObj = (u.branch as Record<string, unknown> | null) ?? {};
              const roleName = String(roleObj.name ?? "customer");
              const mappedRole: UserRoleKey =
                roleName === "admin" || roleName === "seller" || roleName === "manager" ? roleName : "customer";
              return {
                id: String(u._id ?? ""),
                name: String(u.name ?? ""),
                email: String(u.email ?? ""),
                phone: String(u.phone ?? "—"),
                role: mappedRole,
                branch: String(branchObj.name ?? (mappedRole === "admin" ? "All Branches" : "Online Store")),
                status: u.isActive === false ? "Suspended" : "Active",
                joinedAt: String(u.createdAt ?? "").slice(0, 10),
                lastActive: "Synced",
              };
            }),
          );
        }
      })
      .catch(() => {});
  }, [auth]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [branchFilter, setBranchFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [modalOpen, setModalOpen] = useState(false);

  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newRole, setNewRole] = useState<UserRoleKey>(config.defaultRole);
  const [newBranch, setNewBranch] = useState(branchesData[0].name);

  const baseUsers = users.filter(config.filter);
  const visibleUsers = baseUsers.filter((user) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      user.name.toLowerCase().includes(q) ||
      user.email.toLowerCase().includes(q) ||
      user.phone.toLowerCase().includes(q) ||
      user.id.toLowerCase().includes(q);
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    const matchesBranch = branchFilter === "all" || user.branch === branchFilter;
    const matchesStatus = statusFilter === "all" || user.status === statusFilter;
    return matchesSearch && matchesRole && matchesBranch && matchesStatus;
  });

  const activeCount = baseUsers.filter((u) => u.status === "Active").length;
  const invitedCount = baseUsers.filter((u) => u.status === "Invited").length;
  const suspendedCount = baseUsers.filter((u) => u.status === "Suspended").length;

  const handleAddUser = (event: React.FormEvent) => {
    event.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    const created: ManagedUser = {
      id: `USR-${101 + users.length}`,
      name: newName.trim(),
      email: newEmail.trim(),
      phone: newPhone.trim() || "+91 98390 00000",
      role: newRole,
      branch: newBranch,
      status: "Active",
      joinedAt: "2026-12-01",
      lastActive: "Just added",
    };
    setUsers((prev) => [created, ...prev]);
    setNewName("");
    setNewEmail("");
    setNewPhone("");
    setModalOpen(false);
  };

  const toggleStatus = (id: string) => {
    setUsers((prev) =>
      prev.map((user) =>
        user.id === id
          ? { ...user, status: user.status === "Suspended" ? "Active" : "Suspended" }
          : user,
      ),
    );
  };

  const updateRole = (id: string, role: UserRoleKey) => {
    setUsers((prev) => prev.map((user) => (user.id === id ? { ...user, role } : user)));
  };

  const updateBranch = (id: string, branch: string) => {
    setUsers((prev) => prev.map((user) => (user.id === id ? { ...user, branch } : user)));
  };

  return (
    <>
      <PageHeader
        title={config.title}
        subtitle={config.subtitle}
        badge={`${baseUsers.length} accounts`}
        actions={
          <button
            type="button"
            onClick={() => setModalOpen((open) => !open)}
            className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-dark"
          >
            {modalOpen ? "Close Form" : "+ Add User"}
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Total Accounts" value={`${baseUsers.length}`} hint="in this directory" />
        <StatCard label="Active" value={`${activeCount}`} hint="verified & active" />
        <StatCard label="Pending Invites" value={`${invitedCount}`} hint="awaiting password setup" />
        <StatCard label="Suspended" value={`${suspendedCount}`} hint="access revoked" />
      </div>

      {modalOpen && (
        <form onSubmit={handleAddUser} className="card mt-4 border-primary/40">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="card-title">Create New User</h2>
              <p className="mt-0.5 text-xs text-muted">Assign role and Lucknow branch access</p>
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Full name"
              className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm outline-none focus:border-primary"
            />
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Email address"
              className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm outline-none focus:border-primary"
            />
            <input
              type="tel"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder="+91 98390 XXXXX"
              className="h-10 rounded-xl border border-line bg-canvas/50 px-3 text-sm outline-none focus:border-primary"
            />
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as UserRoleKey)}
              className="h-10 rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-primary"
            >
              {(Object.keys(roleLabels) as UserRoleKey[]).map((key) => (
                <option key={key} value={key}>
                  {roleLabels[key]}
                </option>
              ))}
            </select>
            <select
              value={newBranch}
              onChange={(e) => setNewBranch(e.target.value)}
              className="h-10 rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-primary"
            >
              {allBranchOptions.map((branch) => (
                <option key={branch} value={branch}>
                  {branch}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-line px-4 py-2 text-xs font-medium text-muted hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white hover:bg-primary-dark"
            >
              Save User
            </button>
          </div>
        </form>
      )}

      <section className="card mt-4">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, phone, or ID..."
            className="h-10 w-full rounded-xl border border-line bg-canvas/50 px-3 text-sm outline-none focus:border-primary sm:min-w-60 sm:flex-1"
          />
          {preset === "all" && (
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-10 rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-primary"
            >
              <option value="all">All Roles</option>
              {(Object.keys(roleLabels) as UserRoleKey[]).map((key) => (
                <option key={key} value={key}>
                  {roleLabels[key]}
                </option>
              ))}
            </select>
          )}
          <select
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="h-10 rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-primary"
          >
            <option value="all">All Branches</option>
            {allBranchOptions.map((branch) => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-primary"
          >
            <option value="all">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Invited">Invited</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>User</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Branch</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Last Active</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {visibleUsers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-muted">
                    No users match the current filter.
                  </td>
                </tr>
              ) : (
                visibleUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-tint text-xs font-semibold text-primary-dark">
                          {user.name
                            .split(" ")
                            .slice(0, 2)
                            .map((part) => part[0])
                            .join("")}
                        </span>
                        <div>
                          <p className="font-semibold">{user.name}</p>
                          <p className="text-xs text-muted">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="text-muted">{user.phone}</td>
                    <td>
                      <select
                        aria-label={`Role for ${user.name}`}
                        value={user.role}
                        onChange={(e) => updateRole(user.id, e.target.value as UserRoleKey)}
                        className="rounded-lg border border-line bg-canvas/60 px-2 py-1 text-xs font-medium outline-none focus:border-primary"
                      >
                        {(Object.keys(roleLabels) as UserRoleKey[]).map((key) => (
                          <option key={key} value={key}>
                            {roleLabels[key]}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <select
                        aria-label={`Branch for ${user.name}`}
                        value={user.branch}
                        onChange={(e) => updateBranch(user.id, e.target.value)}
                        className="rounded-lg border border-line bg-white px-2 py-1 text-xs text-muted outline-none focus:border-primary"
                      >
                        {allBranchOptions.map((branch) => (
                          <option key={branch} value={branch}>
                            {branch}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <Badge tone={statusTone[user.status]}>{user.status}</Badge>
                    </td>
                    <td className="text-muted">{formatDate(user.joinedAt)}</td>
                    <td className="text-muted">{user.lastActive}</td>
                    <td className="text-right">
                      <button
                        type="button"
                        onClick={() => toggleStatus(user.id)}
                        className="rounded-lg border border-line px-2.5 py-1 text-xs font-medium text-ink hover:border-primary hover:text-primary-dark"
                      >
                        {user.status === "Suspended" ? "Activate" : "Suspend"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
