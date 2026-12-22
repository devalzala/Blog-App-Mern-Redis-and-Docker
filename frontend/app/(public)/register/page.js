import Link from "next/link";
import RegisterForm from "./RegisterForm";

export const metadata = {
  title: "Create account | Fieldnotes",
  description: "Create a Fieldnotes account to start writing and sharing stories.",
};

export default function RegisterPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f5f7f4] px-4 py-12 text-[#1d2c24]">
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 -top-40 h-96 w-96 rounded-full bg-[#dce9dc] blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-48 -right-24 h-[30rem] w-[30rem] rounded-full bg-[#e9e5d7] blur-3xl" />
      <section className="relative w-full max-w-md rounded-3xl border border-white/80 bg-white/90 p-8 shadow-[0_24px_80px_-32px_rgba(38,57,43,0.25)] backdrop-blur sm:p-10">
        <Link href="/" className="mb-9 inline-flex items-center gap-2.5 text-sm font-semibold tracking-wide text-[#263b2d]">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#315b40] text-white" aria-hidden="true">✳</span>
          FIELDNOTES
        </Link>
        <div className="mb-7">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#66836b]">Join the community</p>
          <h1 className="text-3xl font-semibold tracking-tight">Create your account</h1>
          <p className="mt-2 text-sm leading-6 text-[#718078]">A little space for your next great idea.</p>
        </div>
        <RegisterForm />
        <p className="mt-7 text-center text-sm text-[#718078]">Already have an account? <a href="/login" className="font-semibold text-[#315b40] hover:underline">Sign in</a></p>
      </section>
    </main>
  );
}
