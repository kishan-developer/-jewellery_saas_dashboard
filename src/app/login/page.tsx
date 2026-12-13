"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authApi, setAuthSession, useAuthSession } from "@/lib/apiClient";
import { getRoleHomePath, isDashboardRoleAllowed } from "@/lib/navigation";
import { getAuthRoleName } from "@/lib/session";
import { site } from "@store/lib/site";
import logo from "../../../public/Dhammawat_jewellers_logo.jpeg";

const demoRoleAccounts = [
  {
    id: "admin",
    label: "Super Admin",
    desc: "Full multi-vendor control, KYC, bullion & finance",
    user: { _id: "demo-admin", name: "Kishan Dhammawat", email: "admin@dhammawatjewellers.in", role: { _id: "r-admin", name: "admin", label: "Super Admin" } },
  },
  {
    id: "manager",
    label: "Operations Manager",
    desc: "Branches, Seller KYC queue, appointments & stock",
    user: { _id: "demo-manager", name: "Rajesh Verma", email: "rajesh.verma@dhammawatjewellers.in", role: { _id: "r-manager", name: "manager", label: "Operations Manager" } },
  },
];

function EyeToggle({ visible, onToggle }: { visible: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={visible ? "Hide password" : "Show password"}
      title={visible ? "Hide password" : "Show password"}
      className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-muted transition-colors hover:text-ink"
    >
      {visible ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94" />
          <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-3.17 4.49" />
          <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
          <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      )}
    </button>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuthSession();

  const [mode, setMode] = useState<"login" | "update-password">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!auth) return;
    router.replace(getRoleHomePath(getAuthRoleName(auth.user.role)));
  }, [auth, router]);

  const switchMode = (next: "login" | "update-password") => {
    setMode(next);
    setError(null);
    setSuccess(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await authApi.login(email.trim(), password);
      const roleName = getAuthRoleName(res.user.role);
      if (!isDashboardRoleAllowed(roleName)) {
        await authApi.logout();
        setError("Only Admin and Operations Manager accounts can access this dashboard. Customers and Sellers use the storefront portals.");
        return;
      }
      const target = getRoleHomePath(roleName);
      router.replace(target);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }
    if (currentPassword === newPassword) {
      setError("New password must be different from your current password.");
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.updatePassword(email.trim(), currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPassword("");
      setMode("login");
      setSuccess(res.message || "Password updated successfully. Sign in with your new password.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update password. Please verify your details.");
    } finally {
      setLoading(false);
    }
  };

  const inputCls =
    "mt-1.5 h-11 w-full rounded-xl border border-line bg-canvas/50 px-3.5 text-sm text-ink outline-none transition-colors focus:border-primary focus:bg-white";

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-line bg-white p-8 shadow-lg">
        <div className="flex flex-col items-center text-center">
          <Image
            src={logo}
            alt={site.name}
            priority
            sizes="56px"
            className="h-14 w-14 rounded-2xl object-contain shadow-sm"
          />
          <p className="mt-4 text-[11px] font-semibold tracking-[0.25em] text-primary-dark uppercase">
            {site.name}
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-ink">
            {mode === "login" ? "Dashboard Sign In" : "Update Password"}
          </h1>
          <p className="mt-1 text-xs text-muted">
            {mode === "login"
              ? "Sign in with your authorized account. Access and routes are assigned automatically by your role."
              : "Verify your current password to set a new password for your account."}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 rounded-xl border border-line bg-canvas/60 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`rounded-lg py-2 transition-colors ${
              mode === "login" ? "bg-white text-primary-dark shadow-sm" : "text-muted hover:text-ink"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode("update-password")}
            className={`rounded-lg py-2 transition-colors ${
              mode === "update-password" ? "bg-white text-primary-dark shadow-sm" : "text-muted hover:text-ink"
            }`}
          >
            Update Password
          </button>
        </div>

        {mode === "login" ? (
          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <label className="block text-xs font-medium text-muted uppercase">
              Email Address
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@dhammawatjewellers.in"
                className={inputCls}
              />
            </label>

            <label className="block text-xs font-medium text-muted uppercase">
              Password
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className={`${inputCls} pr-11`}
                />
                <EyeToggle visible={showPassword} onToggle={() => setShowPassword((v) => !v)} />
              </div>
            </label>

            {success && (
              <div
                role="status"
                className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700"
              >
                {success}
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="h-11 w-full rounded-xl bg-primary text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:opacity-60"
            >
              {loading ? "Verifying credentials…" : "Sign In"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleUpdatePassword} className="mt-5 space-y-4">
            <label className="block text-xs font-medium text-muted uppercase">
              Email Address
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@dhammawatjewellers.in"
                className={inputCls}
              />
            </label>

            <label className="block text-xs font-medium text-muted uppercase">
              Current Password
              <div className="relative">
                <input
                  type={showCurrent ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className={`${inputCls} pr-11`}
                />
                <EyeToggle visible={showCurrent} onToggle={() => setShowCurrent((v) => !v)} />
              </div>
            </label>

            <label className="block text-xs font-medium text-muted uppercase">
              New Password
              <div className="relative">
                <input
                  type={showNew ? "text" : "password"}
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className={`${inputCls} pr-11`}
                />
                <EyeToggle visible={showNew} onToggle={() => setShowNew((v) => !v)} />
              </div>
            </label>

            <label className="block text-xs font-medium text-muted uppercase">
              Confirm New Password
              <div className="relative">
                <input
                  type={showConfirm ? "text" : "password"}
                  required
                  minLength={8}
                  maxLength={72}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className={`${inputCls} pr-11`}
                />
                <EyeToggle visible={showConfirm} onToggle={() => setShowConfirm((v) => !v)} />
              </div>
            </label>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="h-11 w-full rounded-xl bg-primary text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:opacity-60"
            >
              {loading ? "Updating password…" : "Update Password"}
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-line pt-5">
          <p className="text-center text-[11px] font-semibold tracking-[0.2em] text-primary-dark uppercase">
            Quick Role-Wise Dashboard Preview
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {demoRoleAccounts.map((acc) => (
              <button
                key={acc.id}
                type="button"
                onClick={() => {
                  setAuthSession({ accessToken: `demo-role-${acc.id}`, user: acc.user });
                  router.replace(getRoleHomePath(acc.id));
                }}
                className="rounded-xl border border-line bg-canvas/70 p-2.5 text-left transition-colors hover:border-primary hover:bg-tint"
              >
                <p className="text-xs font-semibold text-ink">{acc.label}</p>
                <p className="mt-0.5 line-clamp-2 text-[10px] leading-4 text-muted">{acc.desc}</p>
              </button>
            ))}
          </div>
        </div>

        <p className="mt-5 text-center text-[11px] text-muted">
          Protected by JWT authentication &amp; Admin / Manager RBAC.
        </p>
      </div>
    </div>
  );
}
