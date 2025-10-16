// Enhanced Express backend for ChatBox with AI integration
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { nanoid } = require('nanoid');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 4000;
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(UPLOAD_DIR));

// storage
const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, UPLOAD_DIR),
  filename: (_, file, cb) => {
    const id = nanoid(12);
    const ext = path.extname(file.originalname) || '.bin';
    cb(null, `${id}${ext}`);
  }
});
const upload = multer({ storage });

// health
app.get('/api/health', (req, res) => {
  res.json({ ok: true, name: 'chatbox-backend', time: new Date().toISOString() });
});

// AI-powered chat endpoint
app.post('/api/messages', async (req, res) => {
  try {
    const { text } = req.body || {};
    
    if (!text || text.trim() === '') {
      return res.json({ message: 'Hello! I\'m your AI assistant. How can I help you today?' });
    }

    // Try to get AI response from configured provider
    const aiResponse = await getAIResponse(text);
    
    if (aiResponse) {
      res.json({ message: aiResponse });
    } else {
      // Fallback to enhanced local responses
      const fallbackResponse = generateEnhancedResponse(text);
      res.json({ message: fallbackResponse });
    }
  } catch (error) {
    console.error('Error processing message:', error);
    res.json({ message: 'I apologize, but I\'m having trouble processing your request right now. Please try again.' });
  }
});

// upload endpoint (images)
app.post('/api/upload', upload.array('files', 8), (req, res) => {
  const files = (req.files || []).map(f => ({
    filename: f.filename,
    url: `/uploads/${f.filename}`,
    mime: f.mimetype,
    size: f.size
  }));
  res.json({ files });
});

// AI Integration Functions
async function getAIResponse(userMessage) {
  const provider = process.env.AI_PROVIDER || 'openai';
  
  try {
    switch (provider.toLowerCase()) {
      case 'openai':
        return await getOpenAIResponse(userMessage);
      case 'anthropic':
        return await getAnthropicResponse(userMessage);
      case 'groq':
        return await getGroqResponse(userMessage);
      case 'ollama':
        return await getOllamaResponse(userMessage);
      default:
        console.log(`Unknown AI provider: ${provider}`);
        return null;
    }
  } catch (error) {
    console.error(`Error with ${provider} API:`, error.message);
    return null;
  }
}

// OpenAI Integration
async function getOpenAIResponse(userMessage) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.log('OpenAI API key not found');
    return null;
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful, friendly AI assistant. Keep responses concise and conversational.'
        },
        {
          role: 'user',
          content: userMessage
        }
      ],
      max_tokens: 500,
      temperature: 0.7
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || null;
}

// Anthropic Claude Integration
async function getAnthropicResponse(userMessage) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.log('Anthropic API key not found');
    return null;
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'Content-Type': 'application/json',
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || 'claude-3-haiku-20240307',
      max_tokens: 500,
      messages: [
        {
          role: 'user',
          content: userMessage
        }
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`Anthropic API error: ${response.status}`);
  }

  const data = await response.json();
  return data.content[0]?.text || null;
}

// Groq Integration (Fast LLM API)
async function getGroqResponse(userMessage) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.log('Groq API key not found');
    return null;
  }

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || 'llama3-8b-8192',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful, friendly AI assistant. Keep responses concise and conversational.'
        },
        {
          role: 'user',
          content: userMessage
        }
      ],
      max_tokens: 500,
      temperature: 0.7
    })
  });

  if (!response.ok) {
    throw new Error(`Groq API error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || null;
}

// Ollama Integration (Local AI)
async function getOllamaResponse(userMessage) {
  const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
  const model = process.env.OLLAMA_MODEL || 'llama2';

  const response = await fetch(`${ollamaUrl}/api/generate`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: model,
      prompt: `You are a helpful AI assistant. Respond to this message: ${userMessage}`,
      stream: false
    })
  });

  if (!response.ok) {
    throw new Error(`Ollama API error: ${response.status}`);
  }

  const data = await response.json();
  return data.response || null;
}

// Enhanced fallback responses
function generateEnhancedResponse(userMessage) {
  const lowerMessage = userMessage.toLowerCase();
  
  // More sophisticated response patterns
  const responses = {
    greeting: [
      "Hello! Great to meet you! I'm here to help with any questions you might have.",
      "Hi there! I'm your AI assistant. What can I help you with today?",
      "Hey! Nice to chat with you. How can I assist you?"
    ],
    help: [
      "I'm here to help! I can answer questions, have conversations, help with problem-solving, or just chat. What would you like to know?",
      "I'd be happy to help! I can assist with various topics including general knowledge, creative writing, problem-solving, and more. What do you need help with?",
      "I'm ready to assist! Whether you need information, want to brainstorm ideas, or just have a friendly conversation, I'm here for you."
    ],
    weather: [
      "I don't have access to real-time weather data, but I'd recommend checking your local weather app or a reliable weather website for current conditions.",
      "For current weather information, I'd suggest using a weather service like Weather.com or your phone's weather app, as I don't have access to live weather data."
    ],
    time: [
      `The current time is ${new Date().toLocaleTimeString()} and today's date is ${new Date().toLocaleDateString()}.`,
      `Right now it's ${new Date().toLocaleTimeString()} on ${new Date().toLocaleDateString()}.`
    ],
    thanks: [
      "You're very welcome! I'm happy to help. Is there anything else you'd like to know?",
      "My pleasure! I'm glad I could assist. Feel free to ask if you have more questions.",
      "You're welcome! It's always great to be helpful. What else can I do for you?"
    ],
    goodbye: [
      "Goodbye! It was great chatting with you. Feel free to come back anytime!",
      "See you later! Thanks for the conversation. Take care!",
      "Farewell! I enjoyed our chat. Come back whenever you'd like to talk again!"
    ],
    name: [
      "I'm ChatBot Assistant, your AI-powered chat companion. I'm here to help and have conversations. What's your name?",
      "I'm your AI assistant! I don't have a personal name, but you can call me ChatBot or Assistant. What should I call you?"
    ],
    how_are_you: [
      "I'm doing great, thank you for asking! I'm here and ready to help with whatever you need.",
      "I'm doing well! I'm always excited to chat and help out. How are you doing today?",
      "I'm fantastic! I love having conversations and helping people. What's on your mind?"
    ],
    default: [
      "That's an interesting topic! I'd love to learn more about what you're thinking. Could you tell me more?",
      "I find that quite fascinating! What specific aspect would you like to explore further?",
      "That's a great point! I'm curious to hear more about your perspective on this.",
      "I appreciate you sharing that! What else would you like to discuss about this topic?",
      "That's definitely worth talking about! What made you think about this?"
    ]
  };

  // Determine response category
  let category = 'default';
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
    category = 'greeting';
  } else if (lowerMessage.includes('help')) {
    category = 'help';
  } else if (lowerMessage.includes('weather')) {
    category = 'weather';
  } else if (lowerMessage.includes('time') || lowerMessage.includes('date')) {
    category = 'time';
  } else if (lowerMessage.includes('thank')) {
    category = 'thanks';
  } else if (lowerMessage.includes('bye') || lowerMessage.includes('goodbye') || lowerMessage.includes('see you')) {
    category = 'goodbye';
  } else if (lowerMessage.includes('name') || lowerMessage.includes('who are you')) {
    category = 'name';
  } else if (lowerMessage.includes('how are you') || lowerMessage.includes('how do you feel')) {
    category = 'how_are_you';
  }

  // Return random response from appropriate category
  const categoryResponses = responses[category] || responses.default;
  return categoryResponses[Math.floor(Math.random() * categoryResponses.length)];
}

app.listen(PORT, () => {
  console.log(`ChatBox backend running on http://localhost:${PORT}`);
  console.log(`AI Provider: ${process.env.AI_PROVIDER || 'none (using fallback responses)'}`);
});


