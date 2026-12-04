"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { authApi, getAuthSession, setAuthSession, useAuthSession } from "@/lib/apiClient";
import { getRoleConfig, getRoleHomePath, isPathAllowedForRole } from "@/lib/navigation";
import { getAuthRoleName } from "@/lib/session";

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuthSession();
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

  const allowed = isPathAllowedForRole(roleName, pathname);

  return (
    <>
      <Sidebar />
      <main className="min-w-0 flex-1 overflow-x-hidden px-3 py-4 sm:px-5 sm:py-6 lg:p-8">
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
