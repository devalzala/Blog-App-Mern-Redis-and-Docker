"use client";

import { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { useAuthStore } from "../../../stores/authStore";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);

  async function handleSubmit(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    try {
      await login({ email: values.get("email"), password: values.get("password") });
      toast.success("Signed in successfully!");
      router.push("/dashboard");
    } catch (loginError) {
      toast.error(loginError.message || "Login failed.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium text-[#33443a]">Email address</label>
        <input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com"
          className="h-12 w-full rounded-xl border border-[#dce4dc] bg-white px-4 text-sm text-[#233329] outline-none transition placeholder:text-[#a1ada4] hover:border-[#b9c9bc] focus:border-[#52795a] focus:ring-4 focus:ring-[#52795a]/10" />
      </div>
      <div>
        <div className="mb-2 flex items-center justify-between gap-3">
          <label htmlFor="password" className="text-sm font-medium text-[#33443a]">Password</label>
          <a href="/forgot-password" className="text-xs font-semibold text-[#52795a] hover:text-[#315b40]">Forgot password?</a>
        </div>
        <div className="relative">
          <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required placeholder="Enter your password"
            className="h-12 w-full rounded-xl border border-[#dce4dc] bg-white px-4 pr-12 text-sm text-[#233329] outline-none transition placeholder:text-[#a1ada4] hover:border-[#b9c9bc] focus:border-[#52795a] focus:ring-4 focus:ring-[#52795a]/10" />
          <button type="button" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute inset-y-0 right-3 grid cursor-pointer place-items-center text-[#718078] hover:text-[#315b40]">
            {showPassword ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
          </button>
        </div>
      </div>
      <label className="flex items-center gap-2.5 text-sm text-[#66756b]">
        <input type="checkbox" name="remember" className="h-4 w-4 rounded border-[#cbd7cd] accent-[#315b40] focus:ring-[#52795a]" />
        Remember me
      </label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button disabled={isLoading} type="submit" className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#315b40] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#254a33] focus:outline-none focus:ring-4 focus:ring-[#52795a]/25 disabled:cursor-wait disabled:opacity-60">
        {isLoading ? "Signing in…" : "Sign in"} <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}
