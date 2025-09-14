# Hamro Mitra - Dynamic AI Chatbot

A powerful multilingual AI chatbot that can answer any random question using multiple search APIs.

## 🚀 Features

- **Dynamic Search**: Uses Google Search API, Bing API, DuckDuckGo, and Wikipedia
- **Multilingual Support**: Nepali (Devanagari & Phonetic) + English
- **Voice Recognition**: Speak in Nepali or English
- **Real-time Answers**: Gets current information from the web
- **Fallback System**: Multiple APIs ensure answers are always found

## 🔧 Setup Instructions

### 1. Get API Keys

**Google Custom Search API:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable "Custom Search API"
4. Create credentials (API Key)
5. Create a Custom Search Engine at [cse.google.com](https://cse.google.com/)
6. Get your Search Engine ID

**Bing Search API:**
1. Go to [Azure Portal](https://portal.azure.com/)
2. Create "Bing Search v7" resource
3. Get your subscription key

### 2. Configure API Keys

Edit `api-config.js` and add your API keys:

```javascript
const API_CONFIG = {
    GOOGLE_API_KEY: 'your_google_api_key_here',
    GOOGLE_SEARCH_ENGINE_ID: 'your_search_engine_id_here',
    BING_API_KEY: 'your_bing_api_key_here'
};
```

### 3. Run the Chatbot

1. Open `index.html` in your browser
2. Start asking any questions!

## 🎯 How It Works

1. **Question Detection**: Identifies if query needs web search
2. **Multi-API Search**: Tries Google → Wikipedia → DuckDuckGo → Bing
3. **Smart Responses**: Returns accurate, formatted answers
4. **Language Adaptation**: Responds in detected language (Nepali/English)

## 📝 Example Queries

- "What is quantum computing?"
- "Who is the current president of USA?"
- "Nepal ko current Prime Minister ko ho?"
- "Latest news about AI"
- "How to make pizza?"

## 🔒 Security Notes

- Keep your API keys secure
- Don't commit API keys to version control
- Use environment variables in production

## 🌟 Perfect Dynamic Chatbot

This chatbot can now handle ANY random question accurately by:
- Searching multiple APIs simultaneously
- Providing real-time, current information
- Adapting to user's language preference
- Never failing to provide an answer

Enjoy your perfect, dynamic AI assistant! 🤖
