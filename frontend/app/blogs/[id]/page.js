import Link from "next/link";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { formatDate } from "../../../lib/formatDate";
import { getPostById } from "../../../lib/postsServer";

export const metadata = {
  title: "Blog post | Fieldnotes",
  description: "Read your story on Fieldnotes.",
};

async function BlogDetailContent({ params }) {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth-token")?.value;

  if (!token) {
    redirect("/login");
  }

  const { id } = await params;
  const { unauthorized, post } = await getPostById(token, id);

  if (unauthorized) {
    redirect("/login");
  }

  if (!post) {
    notFound();
  }

  return (
    <article className="mt-6 rounded-2xl border border-[#e3e9e3] bg-white p-6 shadow-sm sm:p-10">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#66836b]">Fieldnotes</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{post.title}</h1>
      <p className="mt-3 text-xs text-[#89958c]">
        Published {formatDate(post.createdAt)}
        {post.updatedAt && post.updatedAt !== post.createdAt
          ? ` · Updated ${formatDate(post.updatedAt)}`
          : ""}
      </p>
      <div className="mt-8 whitespace-pre-wrap text-base leading-7 text-[#33443a]">
        {post.content}
      </div>
    </article>
  );
}

export default function BlogDetailPage({ params }) {
  return (
    <main className="min-h-screen bg-[#f5f7f4] px-5 py-12 text-[#1d2c24] sm:px-8">
      <section className="mx-auto max-w-3xl">
        <Link
          href="/blogs"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#315b40] hover:underline"
        >
          ← Back to blogs
        </Link>
        <Suspense
          fallback={
            <div className="mt-6 rounded-2xl border border-[#e3e9e3] bg-white p-6 shadow-sm sm:p-10">
              <p className="text-sm text-[#718078]">Loading post...</p>
            </div>
          }
        >
          <BlogDetailContent params={params} />
        </Suspense>
      </section>
    </main>
  );
}
