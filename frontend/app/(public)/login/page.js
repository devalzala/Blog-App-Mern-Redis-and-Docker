import Link from "next/link";
import LoginForm from "./LoginForm";

export const metadata = {
  title: "Sign in | Fieldnotes",
  description: "Sign in to your Fieldnotes account.",
};

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f5f7f4] px-4 py-12 text-[#1d2c24]">
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 -top-40 h-96 w-96 rounded-full bg-[#dce9dc] blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -right-24 h-[30rem] w-[30rem] rounded-full bg-[#e9e5d7] blur-3xl" />

      <section className="relative w-full max-w-md rounded-3xl border border-white/80 bg-white/90 p-8 shadow-[0_24px_80px_-32px_rgba(38,57,43,0.25)] backdrop-blur sm:p-10">
        <Link href="/" className="mb-10 inline-flex items-center gap-2.5 text-sm font-semibold tracking-wide text-[#263b2d]">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#315b40] text-white" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth="1.8">
              <path d="M5 19c8 0 14-5 14-14C10 5 5 11 5 19Z" strokeLinejoin="round" />
              <path d="M5 19c2-4 5-7 9-9" strokeLinecap="round" />
            </svg>
          </span>
          FIELDNOTES
        </Link>

        <div className="mb-8">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#66836b]">Welcome back</p>
          <h1 className="text-3xl font-semibold tracking-tight text-[#1d2c24]">Sign in to your account</h1>
          <p className="mt-2 text-sm leading-6 text-[#718078]">Pick up where your reading and writing left off.</p>
        </div>

        <LoginForm />

        <p className="mt-7 text-center text-sm text-[#718078]">
          New here? <a href="/register" className="font-semibold text-[#315b40] hover:underline">Create an account</a>
        </p>
        <div className="mt-8 flex items-center justify-center gap-5 border-t border-[#edf0ed] pt-5 text-xs text-[#929d95]">
          <a href="/privacy" className="hover:text-[#52795a]">Privacy</a>
          <span aria-hidden="true">·</span>
          <a href="/help" className="hover:text-[#52795a]">Need help?</a>
        </div>
      </section>
    </main>
  );
}
