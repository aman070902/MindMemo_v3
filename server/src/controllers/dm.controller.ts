// TODO: Implement direct messages with DynamoDB (Phase 5+)
import { Request, Response } from 'express';

export const getConversations = async (req: Request, res: Response) => {
  return res.status(501).json({ 
    success: false, 
    message: 'Direct messages not yet implemented. Coming in Phase 5.' 
  });
};

export const getConversation = async (req: Request, res: Response) => {
  return res.status(501).json({ 
    success: false, 
    message: 'Direct messages not yet implemented. Coming in Phase 5.' 
  });
};

export const getOrCreateConversation = async (req: Request, res: Response) => {
  return res.status(501).json({ 
    success: false, 
    message: 'Direct messages not yet implemented. Coming in Phase 5.' 
  });
};

export const getMessages = async (req: Request, res: Response) => {
  return res.status(501).json({ 
    success: false, 
    message: 'Direct messages not yet implemented. Coming in Phase 5.' 
  });
};

export const createMessage = async (req: Request, res: Response) => {
  return res.status(501).json({ 
    success: false, 
    message: 'Direct messages not yet implemented. Coming in Phase 5.' 
  });
};

export const sendMessage = async (req: Request, res: Response) => {
  return res.status(501).json({ 
    success: false, 
    message: 'Direct messages not yet implemented. Coming in Phase 5.' 
  });
};
