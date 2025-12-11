import { Request, Response } from 'express';
import {
  createPost as createPostRepo,
  findById,
  listPublicPosts,
  findByUserId,
  updatePost as updatePostRepo,
  deletePost as deletePostRepo,
  upvotePost as upvotePostRepo,
  removeUpvote,
  searchPosts as searchPostsRepo,
} from '../repositories/postRepo';
import { countByPostId } from '../repositories/commentRepo';

const normalizeTags = (tags?: string[] | string): string[] => {
  if (Array.isArray(tags)) {
    return tags.map((tag) => tag.trim()).filter((tag) => tag.length > 0);
  }

  if (typeof tags === 'string') {
    return tags
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);
  }

  return [];
};

const parsePagination = (req: Request) => {
  const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 10));
  return { page, limit };
};

// Attach comment counts to posts and transform for frontend
const attachCommentCounts = async (posts: any[]): Promise<any[]> => {
  const postsWithCounts = await Promise.all(
    posts.map(async (post) => {
      const commentCount = await countByPostId(post.postId);
      return {
        ...post,
        commentCount,
        id: post.postId, // Add id field for frontend compatibility
        _id: post.postId, // Add _id for backward compatibility
        authorId: post.userId, // Map userId to authorId for frontend
        likeCount: post.upvotes, // Map upvotes to likeCount for frontend
        likedBy: post.upvotedBy, // Map upvotedBy to likedBy for frontend
        // imageUrl handling: Clean up malformed URLs and transform correctly
        imageUrl: post.imageUrl 
          ? (() => {
              let url = post.imageUrl;
              // Fix malformed URLs that have localhost prepended to S3 URLs
              if (url.includes('localhost:3000https://') || url.includes('localhost:3000http://')) {
                url = url.replace(/^http:\/\/localhost:3000/, '');
              }
              // If it's already a full URL, use it as-is
              if (url.startsWith('http://') || url.startsWith('https://')) {
                return url;
              }
              // Otherwise, it's a local path, add base URL
              return `http://localhost:3000${url}`;
            })()
          : undefined,
      };
    })
  );
  return postsWithCounts;
};

export const getPosts = async (req: Request, res: Response) => {
  try {
    const { page, limit } = parsePagination(req);

    const { posts, lastEvaluatedKey } = await listPublicPosts(limit);

    // Attach comment counts
    const postsWithCounts = await attachCommentCounts(posts);

    return res.json({
      success: true,
      data: postsWithCounts,
      meta: {
        page,
        limit,
        total: postsWithCounts.length, // Approximate for now
        totalPages: Math.ceil(postsWithCounts.length / limit),
        hasMore: !!lastEvaluatedKey,
      },
    });
  } catch (error: any) {
    console.error('Get posts error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch posts' });
  }
};

export const getMyPosts = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { page, limit } = parsePagination(req);

    const { posts } = await findByUserId(userId, limit);

    // Attach comment counts
    const postsWithCounts = await attachCommentCounts(posts);

    return res.json({
      success: true,
      data: postsWithCounts,
      meta: {
        page,
        limit,
        total: postsWithCounts.length,
        totalPages: Math.ceil(postsWithCounts.length / limit),
      },
    });
  } catch (error: any) {
    console.error('Get my posts error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch posts' });
  }
};

export const getPostById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const post = await findById(id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    // Check if post is public or user is the author
    if (!post.isPublic && post.userId !== req.user?.userId) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    // Attach comment count
    const commentCount = await countByPostId(post.postId);

    return res.json({
      success: true,
      data: {
        ...post,
        id: post.postId,
        _id: post.postId,
        authorId: post.userId,
        likeCount: post.upvotes,
        likedBy: post.upvotedBy,
        commentCount,
        imageUrl: post.imageUrl 
          ? (() => {
              let url = post.imageUrl;
              // Fix malformed URLs that have localhost prepended to S3 URLs
              if (url.includes('localhost:3000https://') || url.includes('localhost:3000http://')) {
                url = url.replace(/^http:\/\/localhost:3000/, '');
              }
              // If it's already a full URL, use it as-is
              if (url.startsWith('http://') || url.startsWith('https://')) {
                return url;
              }
              // Otherwise, it's a local path, add base URL
              return `http://localhost:3000${url}`;
            })()
          : undefined,
      },
    });
  } catch (error: any) {
    console.error('Get post by ID error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch post' });
  }
};

export const createPost = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { title, content, tags, isPublic, imageUrl } = req.body;

    if (!title || !content) {
      return res.status(400).json({ success: false, message: 'Title and content are required' });
    }

    const post = await createPostRepo({
      userId,
      authorName: req.user?.username || 'Unknown',
      title,
      content,
      tags: normalizeTags(tags),
      isPublic: isPublic !== undefined ? isPublic : true,
      imageUrl,
    });

    return res.status(201).json({
      success: true,
      data: {
        ...post,
        id: post.postId,
        _id: post.postId,
        commentCount: 0,
      },
    });
  } catch (error: any) {
    console.error('Create post error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Failed to create post' });
  }
};

export const updatePost = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { id } = req.params;
    const { title, content, tags, isPublic, imageUrl } = req.body;

    const updatedPost = await updatePostRepo(id, userId, {
      title,
      content,
      tags: tags ? normalizeTags(tags) : undefined,
      isPublic,
      imageUrl,
    });

    if (!updatedPost) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    // Attach comment count
    const commentCount = await countByPostId(updatedPost.postId);

    return res.json({
      success: true,
      data: {
        ...updatedPost,
        id: updatedPost.postId,
        _id: updatedPost.postId,
        authorId: updatedPost.userId,
        likeCount: updatedPost.upvotes,
        likedBy: updatedPost.upvotedBy,
        commentCount,
        imageUrl: updatedPost.imageUrl 
          ? (updatedPost.imageUrl.startsWith('http') ? updatedPost.imageUrl : `http://localhost:3000${updatedPost.imageUrl}`)
          : undefined,
      },
    });
  } catch (error: any) {
    console.error('Update post error:', error);
    if (error.message.includes('Unauthorized')) {
      return res.status(403).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: error.message || 'Failed to update post' });
  }
};

export const deletePost = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { id } = req.params;

    await deletePostRepo(id, userId);

    return res.json({
      success: true,
      message: 'Post deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete post error:', error);
    if (error.message.includes('not found')) {
      return res.status(404).json({ success: false, message: error.message });
    }
    if (error.message.includes('Unauthorized')) {
      return res.status(403).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: error.message || 'Failed to delete post' });
  }
};

export const likePost = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { id } = req.params;

    const updatedPost = await upvotePostRepo(id, userId);

    if (!updatedPost) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    // Update author's tokens (give 1 token per upvote)
    const { updateUserTokens } = await import('../repositories/userRepo');
    await updateUserTokens(updatedPost.userId, 1);

    return res.json({
      success: true,
      data: {
        ...updatedPost,
        id: updatedPost.postId,
        _id: updatedPost.postId,
        authorId: updatedPost.userId,
        likeCount: updatedPost.upvotes,
        likedBy: updatedPost.upvotedBy,
        imageUrl: updatedPost.imageUrl 
          ? (updatedPost.imageUrl.startsWith('http') ? updatedPost.imageUrl : `http://localhost:3000${updatedPost.imageUrl}`)
          : undefined,
      },
    });
  } catch (error: any) {
    console.error('Upvote post error:', error);
    if (error.message.includes('already upvoted')) {
      return res.status(400).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: error.message || 'Failed to upvote post' });
  }
};

export const unlikePost = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { id } = req.params;

    const updatedPost = await removeUpvote(id, userId);

    if (!updatedPost) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    // Remove 1 token from author (if upvote is removed)
    const { updateUserTokens } = await import('../repositories/userRepo');
    await updateUserTokens(updatedPost.userId, -1);

    return res.json({
      success: true,
      data: {
        ...updatedPost,
        id: updatedPost.postId,
        _id: updatedPost.postId,
        authorId: updatedPost.userId,
        likeCount: updatedPost.upvotes,
        likedBy: updatedPost.upvotedBy,
        imageUrl: updatedPost.imageUrl 
          ? (updatedPost.imageUrl.startsWith('http') ? updatedPost.imageUrl : `http://localhost:3000${updatedPost.imageUrl}`)
          : undefined,
      },
    });
  } catch (error: any) {
    console.error('Remove upvote error:', error);
    if (error.message.includes('not upvoted')) {
      return res.status(400).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: error.message || 'Failed to remove upvote' });
  }
};

export const searchPosts = async (req: Request, res: Response) => {
  try {
    const query = req.query.q as string;

    if (!query || !query.trim()) {
      return res.status(400).json({ success: false, message: 'Search query is required' });
    }

    const posts = await searchPostsRepo(query.trim(), 20);

    // Attach comment counts
    const postsWithCounts = await attachCommentCounts(posts);

    return res.json({
      success: true,
      data: postsWithCounts,
      query: query.trim(),
    });
  } catch (error: any) {
    console.error('Search posts error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Search failed' });
  }
};
