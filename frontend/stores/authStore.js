import { create } from "zustand";
import api from "../lib/api";
import { usePostStore } from "./postStore";

function getErrorMessage(error, fallback) {
  return error.response?.data?.message || error.message || fallback;
}

export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  isLoading: false,
  error: null,

  logout: async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Clear client auth state even if the backend request fails
    }
    if (typeof window !== "undefined") localStorage.removeItem("auth-token");
    usePostStore.getState().resetPosts();
    set({ user: null, token: null, error: null });
  },

  login: async ({ email, password }) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post("/auth/login", { email, password });
      if (typeof window !== "undefined")
        localStorage.setItem("auth-token", data.token);
      set({
        user: data.user,
        token: data.token,
        isLoading: false,
        error: null,
      });
      return data;
    } catch (requestError) {
      const message = getErrorMessage(
        requestError,
        "Login failed. Please try again.",
      );
      set({ isLoading: false, error: message });
      throw new Error(message);
    }
  },

  register: async ({ name, email, password }) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.post("/auth/register", {
        name,
        email,
        password,
      });
      if (typeof window !== "undefined")
        localStorage.setItem("auth-token", data.token);
      set({
        user: data.user,
        token: data.token,
        isLoading: false,
        error: null,
      });
      return data;
    } catch (requestError) {
      const message = getErrorMessage(
        requestError,
        "Registration failed. Please try again.",
      );
      set({ isLoading: false, error: message });
      throw new Error(message);
    }
  },
}));
