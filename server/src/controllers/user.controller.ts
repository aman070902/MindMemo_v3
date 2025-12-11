import { Request, Response } from 'express';
import { findById as findUserById } from '../repositories/userRepo';
import { findByUserId } from '../repositories/postRepo';
import { countByPostId } from '../repositories/commentRepo';

export const getUserProfile = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    if (!userId || userId.trim() === '') {
      return res.status(400).json({ success: false, message: 'User ID is required' });
    }

    const user = await findUserById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Get user's post count
    const { posts } = await findByUserId(userId, 1); // Just get count, limit to 1
    const postCount = posts.length > 0 ? (await findByUserId(userId, 1000)).posts.length : 0;

    return res.json({
      success: true,
      data: {
        id: user.userId,
        username: user.username,
        email: user.email,
        tokens: user.tokens,
        xp: user.xp,
        level: user.level,
        badge: user.badge,
        createdAt: user.createdAt,
        postCount,
      },
    });
  } catch (error: any) {
    console.error('Get user profile error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch user profile' });
  }
};

export const getUserPosts = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    if (!userId || userId.trim() === '') {
      return res.status(400).json({ success: false, message: 'User ID is required' });
    }

    const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit as string, 10) || 20));

    // Get user's posts (using GSI - already sorted by createdAt desc)
    // Get more than needed to filter public posts
    const { posts } = await findByUserId(userId, limit * 2); // Get more to account for private posts

    // Filter to only public posts
    const publicPosts = posts.filter(post => post.isPublic);

    // Apply pagination
    const skip = (page - 1) * limit;
    const paginatedPosts = publicPosts.slice(skip, skip + limit);

    // Attach comment counts
    const postsWithCounts = await Promise.all(
      paginatedPosts.map(async (post) => {
        const commentCount = await countByPostId(post.postId);
        return {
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
        };
      })
    );

    return res.json({
      success: true,
      data: postsWithCounts,
      meta: {
        page,
        limit,
        total: publicPosts.length,
        totalPages: Math.ceil(publicPosts.length / limit),
      },
    });
  } catch (error: any) {
    console.error('Get user posts error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch user posts' });
  }
};
