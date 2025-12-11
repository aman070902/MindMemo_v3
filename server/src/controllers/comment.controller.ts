// TODO: Implement comments with DynamoDB (Phase 5+)
import { Request, Response } from 'express';
import * as commentRepo from '../repositories/commentRepo';

export const getCommentsByPost = async (req: Request, res: Response) => {
  try {
    const { postId } = req.params;
    const comments = await commentRepo.findByPostId(postId);
    return res.json({ success: true, data: comments });
  } catch (error: any) {
    console.error('Get comments error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch comments' });
  }
};

export const createComment = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { postId } = req.params;
    const { content } = req.body;

    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Comment content is required' });
    }

    const comment = await commentRepo.createComment({
      postId,
      userId: req.user.userId,
      authorName: req.user.username,
      content: content.trim(),
    });

    return res.status(201).json({ success: true, data: comment });
  } catch (error: any) {
    console.error('Create comment error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Failed to create comment' });
  }
};

export const deleteComment = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { commentId } = req.params;
    const deleted = await commentRepo.deleteComment(commentId, req.user.userId);

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Comment not found or unauthorized' });
    }

    return res.json({ success: true, message: 'Comment deleted successfully' });
  } catch (error: any) {
    console.error('Delete comment error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Failed to delete comment' });
  }
};
