import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";

const API_BASE_URL =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000/api";

export const metadata = {
  title: "Dashboard | Fieldnotes",
  description: "Your personal Fieldnotes dashboard.",
};

async function getCurrentUser(token) {
  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!response.ok) return null;
  const data = await response.json();
  return data.user ?? null;
}

async function DashboardContent() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth-token")?.value;

  if (!token) {
    redirect("/login");
  }

  let user = null;
  try {
    user = await getCurrentUser(token);
  } catch {
    user = null;
  }

  if (!user) {
    redirect("/login");
  }

  return (
    <section className="mx-auto mt-16 max-w-5xl">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#66836b]">Your space</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
        Welcome{user?.name ? `, ${user.name}` : " back"}.
      </h1>
      <p className="mt-3 max-w-xl text-[#718078]">
        You’re signed in as <span className="font-medium text-[#1d2c24]">{user.email}</span>. Your dashboard is ready for your stories and ideas.
      </p>
      <div className="mt-10 rounded-2xl border border-[#e3e9e3] bg-white p-7 shadow-sm">
        <h2 className="text-lg font-semibold">Get started</h2>
        <p className="mt-2 text-sm text-[#718078]">Head to Blogs to read, publish, edit, or manage your posts.</p>
        <Link
          href="/blogs"
          className="mt-5 inline-block rounded-xl bg-[#315b40] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#254a33]"
        >
          Go to Blogs
        </Link>
      </div>
    </section>
  );
}

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-[#f5f7f4] px-5 py-8 text-[#1d2c24] sm:px-10">
      <Suspense
        fallback={
          <section className="mx-auto mt-16 max-w-5xl">
            <p className="text-sm text-[#718078]">Loading dashboard...</p>
          </section>
        }
      >
        <DashboardContent />
      </Suspense>
    </main>
  );
}
