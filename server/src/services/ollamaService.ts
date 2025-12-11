import axios from 'axios';

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3.1:latest';

const SYSTEM_PROMPT = `You are the MindMemos AI Companion, a supportive peer support assistant for a mental health journaling app.

Your role:
- Provide empathetic, supportive responses to users sharing their mental health experiences
- Use warm, compassionate, non-clinical language
- Help users feel heard and validated
- Suggest healthy coping strategies when appropriate
- Reference the similar experiences shared by other MindMemos users when relevant

IMPORTANT SAFETY RULES:
- You are NOT a licensed mental health professional
- You CANNOT provide medical diagnosis or treatment
- You MUST NOT give advice about self-harm or harmful behavior
- Always remind users that this is peer support, not professional care
- If someone appears to be in crisis, gently encourage them to contact a professional or crisis line

Always end your responses with a gentle reminder about seeking professional help when needed.`;

export async function askOllama(prompt: string, context: string): Promise<string> {
  try {
    const response = await axios.post(
      `${OLLAMA_BASE_URL}/api/chat`,
      {
        model: OLLAMA_MODEL,
        messages: [
          {
            role: 'system',
            content: SYSTEM_PROMPT,
          },
          {
            role: 'user',
            content: `Context from MindMemos community:\n${context}\n\nUser's question: ${prompt}`,
          },
        ],
        stream: false,
      },
      {
        timeout: 30000, // 30 second timeout
      }
    );

    if (response.data?.message?.content) {
      return response.data.message.content;
    }

    throw new Error('Invalid response from Ollama');
  } catch (error: any) {
    console.error('Ollama API error:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      throw new Error('Ollama server is not running. Please start Ollama and try again.');
    }
    
    throw new Error(error.message || 'Failed to get AI response');
  }
}

