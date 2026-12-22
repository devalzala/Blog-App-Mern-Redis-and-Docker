import Post from "../models/Post.js";
import redisClient from "../redisClient.js";

const postCacheKey = (id) => `post:${id}`;
const postListVersionKey = (authorId) => `posts:list:${authorId}:version`;
const postListCacheKey = (authorId, version, page, pageSize) =>
  `posts:list:${authorId}:v${version}:page:${page}:size:${pageSize}`;
const postCacheTtlSeconds = 300;

async function invalidatePostLists(authorId) {
  try {
    await redisClient.incr(postListVersionKey(authorId));
  } catch (cacheError) {
    console.error("Redis post list invalidation failed:", cacheError.message);
  }
}

export async function listPosts(req, res, next) {
  try {
    const authorId = String(req.user.sub || req.user.id);
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const requestedPageSize = Number.parseInt(req.query.pageSize, 10) || 10;
    const pageSize = Math.min(100, Math.max(1, requestedPageSize));
    let version = "0";
    try {
      version = (await redisClient.get(postListVersionKey(authorId))) || "0";
      const cachedList = await redisClient.get(
        postListCacheKey(authorId, version, page, pageSize),
      );
      if (cachedList) return res.json(JSON.parse(cachedList));
    } catch (cacheError) {
      console.error("Redis post list cache read failed:", cacheError.message);
    }

    const filter = { authorId };
    const [posts, total] = await Promise.all([
      Post.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize),
      Post.countDocuments(filter),
    ]);
    const result = {
      posts,
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    };
    try {
      await redisClient.set(
        postListCacheKey(authorId, version, page, pageSize),
        JSON.stringify(result),
        "EX",
        postCacheTtlSeconds,
      );
    } catch (cacheError) {
      console.error("Redis post list cache write failed:", cacheError.message);
    }
    res.json(result);
  } catch (error) {
    next(error);
  }
}

export async function getPost(req, res, next) {
  try {
    const authorId = String(req.user.sub || req.user.id);
    const cacheKey = postCacheKey(req.params.id);

    try {
      const cachedPost = await redisClient.get(cacheKey);
      if (cachedPost) {
        const parsedPost = JSON.parse(cachedPost);
        if (parsedPost.authorId !== authorId) {
          return res.status(403).json({ message: "You cannot view this post" });
        }
        return res.json(parsedPost);
      }
    } catch (cacheError) {
      console.error("Redis cache read failed:", cacheError.message);
    }

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    try {
      await redisClient.set(
        cacheKey,
        JSON.stringify(post),
        "EX",
        postCacheTtlSeconds,
      );
    } catch (cacheError) {
      console.error("Redis cache write failed:", cacheError.message);
    }

    if (post.authorId !== authorId) {
      return res.status(403).json({ message: "You cannot view this post" });
    }

    res.json(post);
  } catch (error) {
    next(error);
  }
}

export async function createPost(req, res, next) {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res
        .status(400)
        .json({ message: "Title and content are required" });
    }

    const authorId = String(req.user.sub || req.user.id);
    const post = await Post.create({
      title,
      content,
      authorId,
    });
    await invalidatePostLists(authorId);
    res.status(201).json(post);
  } catch (error) {
    next(error);
  }
}

export async function updatePost(req, res, next) {
  try {
    const authorId = String(req.user.sub || req.user.id);
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (post.authorId !== authorId) {
      return res.status(403).json({ message: "You cannot edit this post" });
    }

    const { title, content } = req.body;
    if (title !== undefined) post.title = title;
    if (content !== undefined) post.content = content;
    await post.save();
    await invalidatePostLists(authorId);

    try {
      await redisClient.set(
        postCacheKey(post.id),
        JSON.stringify(post),
        "EX",
        postCacheTtlSeconds,
      );
    } catch (cacheError) {
      console.error("Redis cache update failed:", cacheError.message);
    }

    res.json(post);
  } catch (error) {
    next(error);
  }
}

export async function deletePost(req, res, next) {
  try {
    const authorId = String(req.user.sub || req.user.id);
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });
    if (post.authorId !== authorId) {
      return res.status(403).json({ message: "You cannot delete this post" });
    }

    await post.deleteOne();
    await invalidatePostLists(authorId);
    try {
      await redisClient.del(postCacheKey(post.id));
    } catch (cacheError) {
      console.error("Redis cache invalidation failed:", cacheError.message);
    }

    res.status(204).end();
  } catch (error) {
    next(error);
  }
}
