import { Request, Response } from 'express';
import { IPost } from '../models/Post';
import { askOllama } from '../services/ollamaService';
import * as postRepoModule from '../repositories/postRepo';

interface RecommendedPost {
  postId: string;
  authorId: string;
  authorName: string;
  title: string;
  excerpt: string;
  tags: string[];
}

async function findSimilarPosts(query: string): Promise<RecommendedPost[]> {
  try {
    // TODO: Implement DynamoDB search for similar posts
    // For now, use the searchPosts function from postRepo
    const posts = await postRepoModule.searchPosts(query, 10);
    
    return posts.map((post: IPost) => ({
      postId: post.postId,
      authorId: post.userId,
      authorName: post.authorName,
      title: post.title,
      excerpt: post.content.substring(0, 200).trim() + (post.content.length > 200 ? '...' : ''),
      tags: post.tags || [],
    }));
  } catch (error: any) {
    console.error('Find similar posts error:', error);
    return [];
  }
}

export const aiChat = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const { question } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({ success: false, message: 'Question is required' });
    }

    // Find similar posts from the community
    const similarPosts = await findSimilarPosts(question);

    // Build context from similar posts
    let context = '';
    if (similarPosts.length > 0) {
      context = 'Here are some posts from other MindMemos users who shared similar experiences:\n\n';
      similarPosts.forEach((post, index) => {
        const tagsStr = post.tags.length > 0 ? ` (tags: ${post.tags.map(t => '#' + t).join(' ')})` : '';
        context += `${index + 1}. "${post.title}" by ${post.authorName} – ${post.excerpt}${tagsStr}\n\n`;
      });
    } else {
      context = 'No directly similar posts found in the community yet, but I can still offer support.';
    }

    // Get AI response from Ollama
    const answer = await askOllama(question.trim(), context);

    return res.json({
      success: true,
      answer,
      recommendations: similarPosts,
    });
  } catch (error: any) {
    console.error('AI chat error:', error);
    
    // Provide helpful error message
    let message = 'AI service is currently unavailable';
    if (error.message.includes('Ollama server is not running')) {
      message = 'AI companion is offline. Please make sure Ollama is running.';
    }

    return res.status(500).json({
      success: false,
      message,
      error: error.message,
    });
  }
};

