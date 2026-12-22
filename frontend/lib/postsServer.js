const API_BASE_URL =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5000/api";

export async function getPostsPage(token, page = 1, pageSize = 3) {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });
  const response = await fetch(`${API_BASE_URL}/posts?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (response.status === 401) {
    return { unauthorized: true, data: null };
  }

  if (!response.ok) {
    throw new Error(`Failed to load blog posts (${response.status})`);
  }

  return { unauthorized: false, data: await response.json() };
}

export async function getPostById(token, id) {
  const response = await fetch(`${API_BASE_URL}/posts/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (response.status === 401) {
    return { unauthorized: true, post: null };
  }

  if (response.status === 403 || response.status === 404 || response.status === 400) {
    return { unauthorized: false, post: null };
  }

  if (!response.ok) {
    throw new Error(`Failed to load blog post (${response.status})`);
  }

  return { unauthorized: false, post: await response.json() };
}
