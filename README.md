# ChatBox - AI-Powered Chat Website

A modern, responsive chatbox website with AI assistant functionality. Features a beautiful UI with real-time messaging, file uploads, voice input, and intelligent AI responses.

## 🚀 Features

- **AI-Powered Responses** - Connect with OpenAI, Anthropic Claude, Groq, or Ollama
- **Modern Chat Interface** - Beautiful gradient design with smooth animations
- **File Upload Support** - Upload and share images
- **Voice Input** - Speech-to-text using Web Speech API
- **Emoji Picker** - Add emojis to your messages
- **Theme Support** - Light, dark, and auto themes
- **Message Management** - Edit, delete, copy messages
- **Export/Import** - Save and restore chat history
- **Responsive Design** - Works on desktop and mobile
- **Real-time Backend** - Express.js API with file upload support

## 🏗️ Project Structure

```
chatbox/
├── server/                 # Backend (Node.js + Express)
│   └── index.js           # Main server with AI integration
├── index.html             # Main HTML file
├── script.js              # Frontend JavaScript
├── styles.css             # CSS styling
├── package.json           # Dependencies and scripts
├── env.example            # Environment variables template
├── Dockerfile             # Docker configuration
├── docker-compose.yml     # Docker Compose setup
└── README.md              # This file
```

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Multer** - File upload handling
- **CORS** - Cross-origin resource sharing
- **AI APIs** - OpenAI, Anthropic, Groq, Ollama integration

### Frontend
- **Vanilla JavaScript** - No framework dependencies
- **CSS3** - Modern styling with gradients and animations
- **Web APIs** - Speech Recognition, File API, Local Storage
- **Font Awesome** - Icons

## 🚀 Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up AI API (Optional):**
   ```bash
   # Copy environment template
   cp env.example .env
   
   # Edit .env file and add your API key:
   # For OpenAI: Set OPENAI_API_KEY=your_key_here and AI_PROVIDER=openai
   # For Groq (Free): Set GROQ_API_KEY=your_key_here and AI_PROVIDER=groq
   # For Anthropic: Set ANTHROPIC_API_KEY=your_key_here and AI_PROVIDER=anthropic
   ```

3. **Start development:**
   ```bash
   npm run dev
   ```

4. **Access the app:**
   - Frontend: `http://localhost:3000`
   - Backend API: `http://localhost:4000`

## 🤖 AI Integration

The ChatBox supports multiple AI providers for intelligent responses:

### Supported AI Providers

1. **OpenAI** (GPT-3.5, GPT-4)
   ```env
   AI_PROVIDER=openai
   OPENAI_API_KEY=your_openai_api_key
   OPENAI_MODEL=gpt-3.5-turbo
   ```

2. **Anthropic Claude**
   ```env
   AI_PROVIDER=anthropic
   ANTHROPIC_API_KEY=your_anthropic_api_key
   ANTHROPIC_MODEL=claude-3-haiku-20240307
   ```

3. **Groq** (Fast LLM API - Free tier available)
   ```env
   AI_PROVIDER=groq
   GROQ_API_KEY=your_groq_api_key
   GROQ_MODEL=llama3-8b-8192
   ```

4. **Ollama** (Local AI)
   ```env
   AI_PROVIDER=ollama
   OLLAMA_URL=http://localhost:11434
   OLLAMA_MODEL=llama2
   ```

### Getting API Keys

- **OpenAI**: https://platform.openai.com/api-keys
- **Anthropic**: https://console.anthropic.com/
- **Groq**: https://console.groq.com/ (Free tier available)
- **Ollama**: Install locally at https://ollama.ai/

### Fallback Responses

If no AI provider is configured, the ChatBox uses intelligent fallback responses that can handle common conversation patterns.

## 📦 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Docker (optional, for containerized deployment)

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd chatbox
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment (Optional)**
   ```bash
   cp env.example .env
   # Edit .env with your AI API keys
   ```

4. **Start development servers**
   ```bash
   npm run dev
   ```
   This will start both the backend server (port 4000) and frontend server (port 3000).

5. **Access the application**
   - Open your browser and go to `http://localhost:3000`
   - The backend API will be available at `http://localhost:4000`

### Individual Server Commands

- **Backend only**: `npm run server`
- **Frontend only**: `npm run dev`
- **Production build**: `npm run build`

## 🐳 Docker Deployment

### Using Docker Compose (Recommended)

1. **Build and start the application**
   ```bash
   docker-compose up --build
   ```

2. **Access the application**
   - Open your browser and go to `http://localhost:4000`

### Using Docker directly

1. **Build the Docker image**
   ```bash
   docker build -t chatbox-app .
   ```

2. **Run the container**
   ```bash
   docker run -p 4000:4000 chatbox-app
   ```

## 🌐 Production Deployment

### Environment Variables

Create a `.env` file in the root directory:

```env
NODE_ENV=production
PORT=4000
CLIENT_URL=https://yourdomain.com
AI_PROVIDER=openai
OPENAI_API_KEY=your_api_key
```

### Deployment Options

#### 1. Traditional Server Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Start the production server**
   ```bash
   npm start
   ```

3. **Use a process manager** (PM2 recommended)
   ```bash
   npm install -g pm2
   pm2 start server/index.js --name chatbox
   ```

#### 2. Cloud Platform Deployment

**Heroku:**
```bash
# Install Heroku CLI
# Login to Heroku
heroku login

# Create app
heroku create your-chatbox-app

# Set environment variables
heroku config:set AI_PROVIDER=openai
heroku config:set OPENAI_API_KEY=your_key

# Deploy
git push heroku main
```

**Vercel:**
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

**Railway:**
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway deploy
```

## 🔧 Configuration

### Server Configuration

The server can be configured using environment variables:

- `PORT` - Server port (default: 4000)
- `NODE_ENV` - Environment (development/production)
- `CLIENT_URL` - Frontend URL for CORS
- `AI_PROVIDER` - AI service provider
- `UPLOAD_DIR` - Directory for file uploads

### Client Configuration

The client connects to the server using the `REACT_APP_SERVER_URL` environment variable:

- Development: `http://localhost:4000`
- Production: Set to your production server URL

## 📱 API Endpoints

### REST API

- `GET /api/health` - Health check
- `POST /api/messages` - Send messages to AI
- `POST /api/upload` - Upload files/images

### Request/Response Examples

**Send Message:**
```bash
curl -X POST http://localhost:4000/api/messages \
  -H "Content-Type: application/json" \
  -d '{"text": "Hello, how are you?"}'
```

**Response:**
```json
{
  "message": "Hello! I'm doing great, thank you for asking! I'm here and ready to help with whatever you need."
}
```

## 🎨 Customization

### Styling
- Modify `styles.css` for UI changes
- Update color schemes in the CSS variables
- Add new animations or transitions

### Features
- Add new AI providers in `server/index.js`
- Implement message reactions
- Add private messaging
- Include message search
- Add user profiles

## 🐛 Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   # Kill process on port 4000
   npx kill-port 4000
   ```

2. **CORS errors**
   - Ensure `CLIENT_URL` environment variable is set correctly
   - Check that the frontend URL matches the CORS configuration

3. **AI API errors**
   - Verify API keys are correct
   - Check API provider status
   - Ensure you have sufficient API credits

4. **Build errors**
   ```bash
   # Clear npm cache
   npm cache clean --force
   
   # Delete node_modules and reinstall
   rm -rf node_modules
   npm install
   ```

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

If you encounter any issues or have questions:

1. Check the troubleshooting section above
2. Search existing issues in the repository
3. Create a new issue with detailed information

## 🎯 Roadmap

- [ ] Message persistence with database
- [ ] User authentication and profiles
- [ ] Private messaging
- [ ] File sharing
- [ ] Message reactions
- [ ] Dark mode
- [ ] Mobile app (React Native)
- [ ] Voice messages
- [ ] Video calls integration

---

**Happy Chatting! 🎉**