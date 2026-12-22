import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { BLOGS_PAGE_SIZE } from "../../lib/pagination";
import { getPostsPage } from "../../lib/postsServer";
import BlogsClient from "./BlogsClient";

export const metadata = {
  title: "Blogs | Fieldnotes",
  description: "Your stories, notes, and ideas on Fieldnotes.",
};

async function BlogsLoader() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth-token")?.value;

  if (!token) {
    redirect("/login");
  }

  let result = { unauthorized: false, data: null };
  try {
    result = await getPostsPage(token, 1, BLOGS_PAGE_SIZE);
  } catch {
    result = { unauthorized: false, data: null };
  }

  if (result.unauthorized) {
    redirect("/login");
  }

  return <BlogsClient initialData={result.data} />;
}

export default function BlogsPage() {
  return (
    <main className="min-h-screen bg-[#f5f7f4] px-5 py-12 text-[#1d2c24] sm:px-8">
      <section className="mx-auto max-w-6xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#66836b]">Your posts</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Blogs</h1>
        <Suspense fallback={<p className="mt-10 text-sm text-[#718078]">Loading posts...</p>}>
          <BlogsLoader />
        </Suspense>
      </section>
    </main>
  );
}
