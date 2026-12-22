import { create } from "zustand";
import api from "../lib/api";
import { BLOGS_PAGE_SIZE } from "../lib/pagination";

function getErrorMessage(error, fallback) {
  return error.response?.data?.message || error.message || fallback;
}

export const usePostStore = create((set, get) => ({
  posts: [],
  initialized: false,
  isLoading: false,
  isCreating: false,
  deletingId: null,
  error: null,
  page: 1,
  pageSize: BLOGS_PAGE_SIZE,
  total: 0,
  totalPages: 1,

  hydratePosts: (data) => {
    if (!data) return;
    set({
      posts: data.posts ?? [],
      page: data.page ?? 1,
      pageSize: data.pageSize ?? BLOGS_PAGE_SIZE,
      total: data.total ?? 0,
      totalPages: Math.max(1, data.totalPages ?? 1),
      isLoading: false,
      error: null,
      initialized: true,
    });
  },

  resetPosts: () => {
    set({
      posts: [],
      initialized: false,
      isLoading: false,
      isCreating: false,
      deletingId: null,
      error: null,
      page: 1,
      pageSize: BLOGS_PAGE_SIZE,
      total: 0,
      totalPages: 1,
    });
  },

  fetchPosts: async (page = 1, pageSize = get().pageSize) => {
    set({ isLoading: true, error: null });
    try {
      const { data } = await api.get("/posts", { params: { page, pageSize } });
      set({ posts: data.posts, page: data.page, pageSize: data.pageSize, total: data.total, totalPages: data.totalPages, isLoading: false, initialized: true });
      return data.posts;
    } catch (error) {
      const message = getErrorMessage(error, "Could not load blog posts.");
      set({ error: message, isLoading: false });
      throw new Error(message);
    }
  },

  createPost: async ({ title, content }) => {
    set({ isCreating: true, error: null });
    try {
      const { data } = await api.post("/posts", { title, content });
      set((state) => ({
        posts: state.page === 1 ? [data, ...state.posts].slice(0, state.pageSize) : state.posts,
        total: state.total + 1,
        totalPages: Math.ceil((state.total + 1) / state.pageSize),
        isCreating: false,
        initialized: true,
      }));
      return data;
    } catch (error) {
      const message = getErrorMessage(error, "Could not publish the post.");
      set({ error: message, isCreating: false });
      throw new Error(message);
    }
  },

  updatePost: async (id, { title, content }) => {
    set({ isCreating: true, error: null });
    try {
      const { data } = await api.patch(`/posts/${id}`, { title, content });
      set((state) => ({
        posts: state.posts.map((post) => (post._id === id ? data : post)),
        isCreating: false,
        initialized: true,
      }));
      return data;
    } catch (error) {
      const message = getErrorMessage(error, "Could not update the post.");
      set({ error: message, isCreating: false });
      throw new Error(message);
    }
  },

  deletePost: async (id) => {
    set({ deletingId: id });
    try {
      await api.delete(`/posts/${id}`);
      set((state) => {
        const total = Math.max(0, state.total - 1);
        const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
        return {
          posts: state.posts.filter((post) => post._id !== id),
          total,
          totalPages,
          deletingId: null,
          initialized: true,
        };
      });
    } catch (error) {
      const message = getErrorMessage(error, "Could not delete the post.");
      set({ deletingId: null });
      throw new Error(message);
    }
  },
}));
