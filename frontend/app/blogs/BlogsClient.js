"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { formatDate } from "../../lib/formatDate";
import { BLOGS_PAGE_SIZE } from "../../lib/pagination";
import { usePostStore } from "../../stores/postStore";

export default function BlogsClient({ initialData }) {
  const [showForm, setShowForm] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [postToDelete, setPostToDelete] = useState(null);

  const storePosts = usePostStore((state) => state.posts);
  const storeInitialized = usePostStore((state) => state.initialized);
  const loading = usePostStore((state) => state.isLoading);
  const error = usePostStore((state) => state.error);
  const storePage = usePostStore((state) => state.page);
  const storePageSize = usePostStore((state) => state.pageSize);
  const storeTotalPages = usePostStore((state) => state.totalPages);
  const hydratePosts = usePostStore((state) => state.hydratePosts);
  const fetchPosts = usePostStore((state) => state.fetchPosts);
  const createPost = usePostStore((state) => state.createPost);
  const updatePost = usePostStore((state) => state.updatePost);
  const deletePost = usePostStore((state) => state.deletePost);
  const deletingId = usePostStore((state) => state.deletingId);
  const saving = usePostStore((state) => state.isCreating);

  useEffect(() => {
    if (initialData) {
      hydratePosts(initialData);
    } else {
      fetchPosts(1, BLOGS_PAGE_SIZE).catch(() => { });
    }
  }, [initialData, hydratePosts, fetchPosts]);

  const posts = storeInitialized ? storePosts : (initialData?.posts ?? storePosts);
  const page = storeInitialized ? storePage : (initialData?.page ?? storePage);
  const pageSize = storeInitialized
    ? storePageSize
    : (initialData?.pageSize ?? BLOGS_PAGE_SIZE);
  const totalPages = storeInitialized
    ? storeTotalPages
    : (initialData?.totalPages ?? storeTotalPages);

  function changePage(nextPage) {
    fetchPosts(nextPage, pageSize).catch(() => { });
  }

  function openCreateForm() {
    setEditingPost(null);
    setShowForm(true);
  }

  function openEditForm(post) {
    setEditingPost(post);
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingPost(null);
  }

  function closeDeleteDialog() {
    if (deletingId) return;
    setPostToDelete(null);
  }

  async function handleConfirmDelete() {
    if (!postToDelete) return;
    const post = postToDelete;
    const shouldRefetch = totalPages > 1;
    const nextPage = posts.length === 1 && page > 1 ? page - 1 : page;
    try {
      await deletePost(post._id);
      toast.success("Blog post deleted!");
      if (shouldRefetch) {
        fetchPosts(nextPage, pageSize).catch(() => { });
      }
    } catch (requestError) {
      toast.error(requestError.message || "Could not delete the post.");
    } finally {
      setPostToDelete(null);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    try {
      const postData = {
        title: values.get("title"),
        content: values.get("content"),
      };
      if (editingPost) {
        await updatePost(editingPost._id, postData);
        toast.success("Blog post updated!");
      } else {
        await createPost(postData);
        toast.success("Blog post published!");
      }
      closeForm();
      form.reset();
    } catch (requestError) {
      toast.error(
        requestError.message ||
        (editingPost ? "Could not update the post." : "Could not publish the post."),
      );
    }
  }

  return (
    <>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
        <p className="text-[#718078]">Stories, notes, and ideas from Fieldnotes.</p>
        <button type="button" onClick={openCreateForm} className="cursor-pointer rounded-xl bg-[#315b40] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#254a33]">+ Add blog</button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#17251c]/50 px-4 py-8 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) closeForm(); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="blog-dialog-title" className="w-full max-w-lg rounded-2xl border border-[#e3e9e3] bg-white p-6 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#66836b]">{editingPost ? "Update your post" : "Share your thoughts"}</p>
                <h2 id="blog-dialog-title" className="mt-2 text-2xl font-semibold">{editingPost ? "Edit blog" : "Add a blog"}</h2>
              </div>
              <button type="button" disabled={saving} onClick={closeForm} aria-label="Close dialog" className="cursor-pointer grid h-9 w-9 place-items-center rounded-full text-xl text-[#718078] hover:bg-[#f1f5f1] disabled:cursor-wait disabled:opacity-50">×</button>
            </div>
            <form key={editingPost?._id || "new"} onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="blog-title" className="mb-2 block text-sm font-medium">Title</label>
                <input id="blog-title" name="title" defaultValue={editingPost?.title || ""} required maxLength={200} placeholder="Give your post a title" className="h-11 w-full rounded-xl border border-[#dce4dc] px-4 text-sm outline-none focus:border-[#52795a] focus:ring-4 focus:ring-[#52795a]/10" />
              </div>
              <div>
                <label htmlFor="blog-content" className="mb-2 block text-sm font-medium">Content</label>
                <textarea id="blog-content" name="content" defaultValue={editingPost?.content || ""} required rows={6} placeholder="Write your post..." className="w-full resize-y rounded-xl border border-[#dce4dc] px-4 py-3 text-sm outline-none focus:border-[#52795a] focus:ring-4 focus:ring-[#52795a]/10" />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" disabled={saving} onClick={closeForm} className="cursor-pointer rounded-xl border border-[#dce4dc] px-4 py-2.5 text-sm font-semibold text-[#526157] hover:bg-[#f8faf8] disabled:cursor-wait disabled:opacity-50">Cancel</button>
                <button disabled={saving} type="submit" className="cursor-pointer rounded-xl bg-[#315b40] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#254a33] disabled:cursor-wait disabled:opacity-60">{saving ? (editingPost ? "Saving..." : "Publishing...") : editingPost ? "Save changes" : "Publish blog"}</button>
              </div>
            </form>
          </section>
        </div>
      )}

      {postToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#17251c]/50 px-4 py-8 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) closeDeleteDialog(); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="delete-dialog-title" className="w-full max-w-md rounded-2xl border border-[#e3e9e3] bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-red-600">Confirm deletion</p>
                <h2 id="delete-dialog-title" className="mt-2 text-xl font-semibold">Delete blog post?</h2>
              </div>
              <button type="button" disabled={deletingId === postToDelete._id} onClick={closeDeleteDialog} aria-label="Close dialog" className="cursor-pointer grid h-9 w-9 place-items-center rounded-full text-xl text-[#718078] hover:bg-[#f1f5f1] disabled:cursor-wait disabled:opacity-50">×</button>
            </div>
            <p className="mt-4 text-sm leading-6 text-[#718078]">
              Are you sure you want to delete <span className="font-semibold text-[#1d2c24]">&ldquo;{postToDelete.title}&rdquo;</span>? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" disabled={deletingId === postToDelete._id} onClick={closeDeleteDialog} className="cursor-pointer rounded-xl border border-[#dce4dc] px-4 py-2.5 text-sm font-semibold text-[#526157] hover:bg-[#f8faf8] disabled:cursor-wait disabled:opacity-50">Cancel</button>
              <button type="button" disabled={deletingId === postToDelete._id} onClick={handleConfirmDelete} className="cursor-pointer rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-wait disabled:opacity-60">{deletingId === postToDelete._id ? "Deleting..." : "Delete"}</button>
            </div>
          </section>
        </div>
      )}

      {loading && <p className="mt-10 text-sm text-[#718078]">Loading posts...</p>}
      {error && <p role="alert" className="mt-10 text-sm text-red-700">{error}</p>}
      {!loading && !error && posts.length === 0 && <p className="mt-10 rounded-2xl border border-[#e3e9e3] bg-white p-7 text-sm text-[#718078]">No blog posts yet. Check back soon.</p>}
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <article key={post._id} className="flex flex-col rounded-2xl border border-[#e3e9e3] bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold">
              <Link href={`/blogs/${post._id}`} prefetch={true} className="transition hover:text-[#315b40] hover:underline">
                {post.title}
              </Link>
            </h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#718078]">{post.content}</p>
            <div className="mt-auto flex items-center justify-between gap-3 pt-5">
              <p className="text-xs text-[#89958c]">{formatDate(post.createdAt)}</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={deletingId === post._id}
                  onClick={() => openEditForm(post)}
                  className="cursor-pointer rounded-lg border border-[#dce4dc] px-3 py-1.5 text-xs font-semibold text-[#315b40] transition hover:bg-[#eaf0ea] disabled:cursor-wait disabled:opacity-50"
                >
                  Edit
                </button>
                <button
                  type="button"
                  disabled={deletingId === post._id}
                  onClick={() => setPostToDelete(post)}
                  className="cursor-pointer rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-wait disabled:opacity-60"
                >
                  {deletingId === post._id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {!loading && totalPages > 1 && (
        <nav aria-label="Blog pages" className="mt-8 flex items-center justify-center gap-4">
          <button type="button" disabled={page <= 1} onClick={() => changePage(page - 1)} className="cursor-pointer rounded-lg border border-[#dce4dc] bg-white px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50">Previous</button>
          <span className="text-sm text-[#718078]">Page {page} of {totalPages}</span>
          <button type="button" disabled={page >= totalPages} onClick={() => changePage(page + 1)} className="cursor-pointer rounded-lg border border-[#dce4dc] bg-white px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50">Next</button>
        </nav>
      )}
    </>
  );
}
