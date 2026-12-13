"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { authApi, getAuthSession, setAuthSession, useAuthSession } from "@/lib/apiClient";
import { getRoleConfig, getRoleHomePath, isDashboardRoleAllowed, isPathAllowedForRole } from "@/lib/navigation";
import { getAuthRoleName, useSidebarCollapsed } from "@/lib/session";

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuthSession();
  const collapsed = useSidebarCollapsed();
  const [verified, setVerified] = useState(false);

  const isLoginRoute = pathname === "/login";

  // Verify live Backend API session on initial mount so expired/revoked tokens cannot access routes
  useEffect(() => {
    let active = true;
    const current = getAuthSession();
    if (!current?.accessToken) {
      setVerified(true);
      return;
    }

    // Allow local role-preview demo sessions without requiring live Express auth verification
    if (current.accessToken.startsWith("demo-role-")) {
      setVerified(true);
      return;
    }

    authApi
      .me()
      .then((res) => {
        if (!active) return;
        const fresh = getAuthSession();
        const resolvedUser = res.user ?? res.data ?? (res._id ? res : undefined);
        if (fresh && resolvedUser) {
          setAuthSession({ accessToken: fresh.accessToken, user: resolvedUser });
        }
        setVerified(true);
      })
      .catch(() => {
        if (!active) return;
        setAuthSession(null);
        setVerified(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const roleName = getAuthRoleName(auth?.user.role);
  const roleConfig = getRoleConfig(roleName);
  const homePath = getRoleHomePath(roleName);

  useEffect(() => {
    if (!verified) return;

    if (!auth && !isLoginRoute) {
      router.replace("/login");
      return;
    }

    if (auth && isLoginRoute) {
      router.replace(homePath);
      return;
    }

    // If a customer hits the root `/`, route them directly to their Customer Dashboard
    if (auth && pathname === "/" && homePath !== "/") {
      router.replace(homePath);
    }
  }, [verified, auth, isLoginRoute, pathname, homePath, router]);

  if (isLoginRoute) {
    return <main className="min-h-screen w-full">{children}</main>;
  }

  // Never flash protected content before auth verification or while redirecting to /login
  if (!verified || !auth) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-canvas text-sm text-muted">
        {verified ? "Redirecting to sign in…" : "Verifying your session…"}
      </div>
    );
  }

  const roleAllowedInPortal = isDashboardRoleAllowed(roleName);

  if (!roleAllowedInPortal) {
    return (
      <main className="flex min-h-screen w-full items-center justify-center bg-canvas px-4">
        <div className="max-w-md rounded-2xl border border-line bg-white p-8 text-center shadow-sm">
          <p className="text-xs font-semibold tracking-widest text-primary-dark uppercase">Admin &amp; Operations Portal Only</p>
          <h1 className="mt-2 text-xl font-semibold text-ink">Access Restricted for This Role</h1>
          <p className="mt-2 text-sm text-muted">
            This dashboard is restricted to <strong className="text-ink">Super Admin</strong> and{" "}
            <strong className="text-ink">Operations Manager</strong> accounts. Customers use{" "}
            <strong className="text-ink">/account</strong> and Partner Jewellers use{" "}
            <strong className="text-ink">/sellers</strong> on the storefront website.
          </p>
          <button
            type="button"
            onClick={async () => {
              await authApi.logout();
              router.replace("/login");
            }}
            className="mt-6 inline-flex h-10 items-center justify-center bg-primary px-5 text-xs font-semibold text-white hover:bg-primary-dark"
          >
            Sign Out &amp; Switch Account
          </button>
        </div>
      </main>
    );
  }

  const allowed = isPathAllowedForRole(roleName, pathname);

  return (
    <>
      <Sidebar />
      <main
        className={`min-w-0 flex-1 overflow-x-hidden px-3 py-4 transition-[margin] sm:px-5 sm:py-6 lg:p-8 ${
          collapsed ? "lg:ml-[76px]" : "lg:ml-64"
        }`}
      >
        {allowed ? (
          children
        ) : (
          <div className="mx-auto mt-16 max-w-md rounded-2xl border border-line bg-white p-8 text-center shadow-sm">
            <p className="text-xs font-semibold tracking-widest text-rose-600 uppercase">403 · Access Restricted</p>
            <h1 className="mt-2 text-xl font-semibold text-ink">Role Permission Required</h1>
            <p className="mt-2 text-sm text-muted">
              Your account is signed in as <strong className="text-ink">{roleConfig.label}</strong>, which does not have
              access to <code className="rounded bg-canvas px-1.5 py-0.5 text-xs">{pathname}</code>.
            </p>
            <Link
              href={homePath}
              className="mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-xs font-semibold text-white hover:bg-primary-dark"
            >
              Go to {roleConfig.label} Home
            </Link>
          </div>
        )}
      </main>
    </>
  );
}
