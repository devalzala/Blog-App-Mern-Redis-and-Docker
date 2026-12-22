"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "../../stores/authStore";

function subscribeToStorage(callback) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getHasStoredToken() {
  return Boolean(localStorage.getItem("auth-token"));
}

function getServerHasStoredToken() {
  return false;
}

export default function AuthenticatedNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const hasStoredToken = useSyncExternalStore(
    subscribeToStorage,
    getHasStoredToken,
    getServerHasStoredToken,
  );
  const authenticated = Boolean(token || hasStoredToken);

  if (!authenticated) return null;

  async function signOut() {
    await logout();
    router.replace("/login");
  }

  const navClass = (href) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${pathname === href ? "bg-[#eaf0ea] text-[#315b40]" : "text-[#65736a] hover:bg-[#f4f7f4] hover:text-[#315b40]"}`;

  return (
    <header className="border-b border-[#e5ebe5] bg-white/90">
      <nav aria-label="Main navigation" className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/dashboard" className="shrink-0 text-sm font-bold tracking-[0.15em] text-[#315b40]">FIELDNOTES</Link>
        <div className="flex items-center gap-1">
          <Link href="/dashboard" className={navClass("/dashboard")}>Dashboard</Link>
          <Link href="/blogs" className={navClass("/blogs")}>Blogs</Link>
        </div>
        <div className="flex items-center gap-3">
          {user?.name && <span className="hidden text-sm text-[#718078] sm:block">{user.name}</span>}
          <button onClick={signOut} className="cursor-pointer rounded-lg border border-[#dce4dc] px-3 py-2 text-sm font-medium text-[#33443a] hover:bg-[#f8faf8]">Sign out</button>
        </div>
      </nav>
    </header>
  );
}
