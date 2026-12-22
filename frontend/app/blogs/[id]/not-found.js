import Link from "next/link";

export default function BlogNotFound() {
  return (
    <main className="min-h-screen bg-[#f5f7f4] px-5 py-12 text-[#1d2c24] sm:px-8">
      <section className="mx-auto max-w-3xl rounded-2xl border border-[#e3e9e3] bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#66836b]">Not found</p>
        <h1 className="mt-3 text-2xl font-semibold">Blog post not found</h1>
        <p className="mt-2 text-sm text-[#718078]">This post may have been deleted or the link is invalid.</p>
        <Link
          href="/blogs"
          className="mt-6 inline-block rounded-xl bg-[#315b40] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#254a33]"
        >
          Back to blogs
        </Link>
      </section>
    </main>
  );
}
