"use client";

import { useState } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { useAuthStore } from "../../../stores/authStore";
import { toast } from "react-toastify";

export default function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess] = useState(false);
  const register = useAuthStore((state) => state.register);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);

  async function handleSubmit(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    try {
      await register({ name: values.get("name"), email: values.get("email"), password: values.get("password") });
      setSuccess(true);
      toast.success("Account created successfully!");
    } catch (registrationError) {
      toast.error(registrationError.message || "Registration failed.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label htmlFor="name" className="mb-2 block text-sm font-medium text-[#33443a]">Name</label>
        <input id="name" name="name" type="text" autoComplete="name" required placeholder="Your name" className="h-12 w-full rounded-xl border border-[#dce4dc] bg-white px-4 text-sm outline-none transition placeholder:text-[#a1ada4] hover:border-[#b9c9bc] focus:border-[#52795a] focus:ring-4 focus:ring-[#52795a]/10" />
      </div>
      <div>
        <label htmlFor="email" className="mb-2 block text-sm font-medium text-[#33443a]">Email address</label>
        <input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" className="h-12 w-full rounded-xl border border-[#dce4dc] bg-white px-4 text-sm outline-none transition placeholder:text-[#a1ada4] hover:border-[#b9c9bc] focus:border-[#52795a] focus:ring-4 focus:ring-[#52795a]/10" />
      </div>
      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-medium text-[#33443a]">Password</label>
        <div className="relative">
          <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} required placeholder="At least 8 characters" className="h-12 w-full rounded-xl border border-[#dce4dc] bg-white px-4 pr-12 text-sm outline-none transition placeholder:text-[#a1ada4] hover:border-[#b9c9bc] focus:border-[#52795a] focus:ring-4 focus:ring-[#52795a]/10" />
          <button type="button" onClick={() => setShowPassword((shown) => !shown)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute inset-y-0 right-3 grid cursor-pointer place-items-center text-[#718078] hover:text-[#315b40]">
            {showPassword ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
          </button>
        </div>
        <p className="mt-2 text-xs text-[#89958c]">Use at least 8 characters.</p>
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {success && <p role="status" className="text-sm text-[#315b40]">Account created successfully. You’re signed in.</p>}
      <button disabled={isLoading} type="submit" className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#315b40] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#254a33] focus:outline-none focus:ring-4 focus:ring-[#52795a]/25 disabled:cursor-wait disabled:opacity-60">{isLoading ? "Creating account…" : "Create account"} <span aria-hidden="true">→</span></button>
    </form>
  );
}
