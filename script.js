// Hamro Mitra - Multilingual AI Chatbot
// Supports Nepali (Devanagari & Phonetic) and English
// Created by Anup Raj Upreti

// Configuration
const CONFIG = {
    AI_NAME: 'हाम्रो मित्र',
    AI_NAME_ENGLISH: 'Hamro Mitra',
    MAX_TOKENS: 1000,
    TEMPERATURE: 0.7,
    CACHE_DURATION: 300000,
    SUPPORTED_LANGUAGES: ['ne-NP', 'en-US', 'en-GB', 'hi-IN'],
    // Enhanced multilingual responses
    RESPONSES: {
        GREETING: {
            NEPALI_FORMAL: [
                'नमस्कार! म ठिक छु। तपाईं कस्तो हुनुहुन्छ?', 
                'नमस्ते! म राम्रो छु। तपाईं कसो छ?',
                'स्वागत छ! म सञ्चै छु। तपाईं कस्तो हुनुहुन्छ?',
                'नमस्कार! म एकदमै राम्रो छु। तपाईं कस्तो हुनुहुन्छ?'
            ],
            NEPALI_INFORMAL: [
                'Ma thikai chu! Tapai k garnu huncha?', 
                'Sanchai chu! Tapai kasto cha?',
                'Ramro chu! Tapai k gareko?',
                'Ma ta ekdam thik chu! Tapai kasto hunuhuncha?',
                'Hajur, ma ramro chu. Tapai kasto cha?'
            ],
            ENGLISH: [
                'I am fine! How are you?', 
                'I am doing well! How about you?',
                'I\'m great! How are you doing?',
                'I\'m doing fantastic! How are you today?'
            ]
        },
        INTRODUCTION: {
            ENGLISH: 'I am an advanced AI assistant powered by multiple AI models including GPT-4, Gemini Pro, and Cohere for accurate responses.'
        },
        HELP: {
            ENGLISH: 'I can help you with any questions using real-time web search and advanced AI models. Ask me anything!'
        },
        THANKS: {
            ENGLISH: 'You\'re welcome! Is there anything else you need?'
        }
    }
};

// Voice Recognition State
let recognition = null;
let isListening = false;
let currentLanguage = 'auto';

// State Management
let isTyping = false;
let currentMessages = [];
let conversationMemory = [];

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    loadSavedTheme();
    initializeChat();
    initializeVoiceRecognition();
});

// Chat Management
function initializeChat() {
    currentMessages = [];
    renderMessages();
    updateSidebar();
}

function startNewChat() {
    currentMessages = [];
    renderMessages();
    updateSidebar();
}

function updateSidebar() {
    const container = document.getElementById('conversations');
    container.innerHTML = `
        <div class="conversation-item active">
            🤖 Hamro Mitra Chat
        </div>
        <div style="padding: 12px; color: #9ca3af; font-size: 12px;">
            🤖 Advanced AI Assistant
        </div>
        <div style="padding: 12px; color: #9ca3af; font-size: 12px;">
            🎤 Voice Recognition Available
        </div>
    `;
}

// Enhanced Voice Recognition Functions
function initializeVoiceRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.maxAlternatives = 3;
        recognition.lang = 'ne-NP'; // Default to Nepali
        
        recognition.onstart = function() {
            isListening = true;
            updateVoiceUI(true);
            showVoiceStatus('🎤 Listening...');
            console.log('Voice recognition started with language:', recognition.lang);
        };
        
        recognition.onresult = function(event) {
            let transcript = '';
            let confidence = 0;
            
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const result = event.results[i];
                transcript += result[0].transcript;
                confidence = result[0].confidence;
                
                // Try alternative results if confidence is low
                if (confidence < 0.7 && result.length > 1) {
                    console.log('Low confidence, trying alternatives:', result);
                    for (let j = 1; j < result.length; j++) {
                        if (result[j].confidence > confidence) {
                            transcript = transcript.replace(result[0].transcript, result[j].transcript);
                            confidence = result[j].confidence;
                        }
                    }
                }
            }
            
            if (event.results[event.results.length - 1].isFinal) {
                console.log('Final transcript:', transcript, 'Confidence:', confidence);
                document.getElementById('messageInput').value = transcript;
                hideVoiceStatus();
                
                // Auto-send if transcript is complete and confidence is reasonable
                if (transcript.trim() && confidence > 0.3) {
                    setTimeout(() => sendMessage(), 300);
                } else if (transcript.trim()) {
                    showVoiceStatus('🔄 कृपया फेरि बोल्नुहोस् / Please speak again');
                    setTimeout(hideVoiceStatus, 2000);
                }
            } else {
                // Show interim results with confidence indicator
                const confidenceIcon = confidence > 0.7 ? '✅' : confidence > 0.4 ? '⚠️' : '❓';
                showVoiceStatus(`🎤 ${confidenceIcon} "${transcript}"`);
            }
        };
        
        recognition.onerror = function(event) {
            console.error('Speech recognition error:', event.error);
            isListening = false;
            updateVoiceUI(false);
            hideVoiceStatus();
            
            let errorMessage = '';
            switch(event.error) {
                case 'no-speech':
                    errorMessage = '🔇 कुनै आवाज सुनिएन / No speech detected';
                    break;
                case 'audio-capture':
                    errorMessage = '🎤 माइक्रोफोन समस्या / Microphone issue';
                    break;
                case 'not-allowed':
                    errorMessage = '🚫 माइक्रोफोन अनुमति चाहिन्छ / Microphone permission needed';
                    break;
                case 'network':
                    errorMessage = '🌐 नेटवर्क समस्या / Network issue';
                    break;
                default:
                    errorMessage = '❌ आवाज पहिचान त्रुटि / Voice recognition error';
            }
            
            showVoiceStatus(errorMessage);
            setTimeout(hideVoiceStatus, 3000);
        };
        
        recognition.onend = function() {
            isListening = false;
            updateVoiceUI(false);
            console.log('Voice recognition ended');
        };
    } else {
        console.warn('Speech recognition not supported');
        // Hide voice buttons if not supported
        const voiceButtons = document.querySelectorAll('.voice-btn, .voice-input-btn');
        voiceButtons.forEach(btn => {
            btn.style.display = 'none';
        });
        
        // Show fallback message
        showVoiceStatus('🚫 Voice recognition not supported in this browser');
        setTimeout(hideVoiceStatus, 3000);
    }
}

function startVoiceInput() {
    if (!recognition) {
        showVoiceStatus('🚫 Voice recognition not available');
        setTimeout(hideVoiceStatus, 2000);
        return;
    }
    
    if (isListening) {
        recognition.stop();
        return;
    }
    
    // Detect language preference and set recognition language with fallback
    const detectedLang = detectLanguagePreference();
    const supportedLanguages = ['ne-NP', 'en-US', 'hi-IN'];
    
    if (detectedLang === 'english') {
        recognition.lang = 'en-US';
    } else if (detectedLang === 'nepali') {
        // Try Nepali first, fallback to Hindi if Nepali not supported
        recognition.lang = 'ne-NP';
    } else {
        // Auto-detect based on recent conversation
        recognition.lang = currentLanguage === 'auto' ? 'ne-NP' : currentLanguage;
    }
    
    console.log('Starting voice recognition with language:', recognition.lang);
    
    try {
        recognition.start();
    } catch (error) {
        console.error('Failed to start voice recognition:', error);
        showVoiceStatus('❌ Voice recognition failed to start');
        setTimeout(hideVoiceStatus, 2000);
    }
}

function toggleVoiceRecognition() {
    startVoiceInput();
}

function updateVoiceUI(listening) {
    const voiceBtn = document.getElementById('voiceBtn');
    const voiceInputBtn = document.getElementById('voiceInputBtn');
    
    if (listening) {
        if (voiceBtn) {
            voiceBtn.innerHTML = '🔴';
            voiceBtn.classList.add('listening');
        }
        if (voiceInputBtn) {
            voiceInputBtn.innerHTML = '🔴';
            voiceInputBtn.classList.add('listening');
        }
    } else {
        if (voiceBtn) {
            voiceBtn.innerHTML = '🎤';
            voiceBtn.classList.remove('listening');
        }
        if (voiceInputBtn) {
            voiceInputBtn.innerHTML = '🎤';
            voiceInputBtn.classList.remove('listening');
        }
    }
}

function showVoiceStatus(message) {
    const voiceStatus = document.getElementById('voiceStatus');
    const listeningText = document.getElementById('listeningText');
    
    if (voiceStatus && listeningText) {
        listeningText.textContent = message;
        voiceStatus.style.display = 'block';
    }
}

function hideVoiceStatus() {
    const voiceStatus = document.getElementById('voiceStatus');
    if (voiceStatus) {
        voiceStatus.style.display = 'none';
    }
}

// Enhanced Message Management with Search Integration
function addMessage(role, content) {
    const message = {
        id: Date.now().toString(),
        role,
        content,
        timestamp: new Date().toISOString()
    };

    currentMessages.push(message);
    renderMessages();
}

// Smart search detection - prioritize direct answers for common queries
function shouldSearchWeb(query) {
    const lowerQuery = query.toLowerCase();
    const personalGreetings = /^(hello|hi|hey)$/i;
    const basicResponses = /^(i am fine|doing well|good|bad|ok|okay|thank you|thanks)$/i;
    const mathExpressions = /^[\d\+\-\*\/\(\)\s\.\^eE]+$/;
    const creatorQuestions = /(who made you|who created you|your creator|your name)/i;
    
    // Don't search for math calculations
    if (mathExpressions.test(query.trim()) || /^\d+[\+\-\*\/\^]\d+/.test(query.trim())) {
        return false;
    }
    
    // Don't search for simple greetings
    if (personalGreetings.test(query.trim()) || basicResponses.test(query.trim())) {
        return false;
    }
    
    // Don't search for creator questions
    if (creatorQuestions.test(query)) {
        return false;
    }
    
    // Don't search for common technical terms we have direct answers for
    if (lowerQuery.includes('machine learning') || lowerQuery === 'ml' || lowerQuery === 'what is ml') {
        return false;
    }
    
    // Search for everything else
    return query.trim().length > 2;
}

// Advanced NLP-powered multi-API search system
async function performWebSearch(query) {
    console.log('Starting advanced NLP search for:', query);
    
    // Preprocess query with NLP understanding
    const processedQuery = await preprocessQueryWithNLP(query);
    console.log('Processed query:', processedQuery);
    
    try {
        // Advanced AI models in priority order
        const searchMethods = [
            { name: 'Gemini Pro', method: () => searchWithGemini(processedQuery.enhanced || query) },
            { name: 'OpenAI GPT', method: () => searchWithOpenAI(processedQuery.enhanced || query) },
            { name: 'Cohere', method: () => searchWithCohere(processedQuery.enhanced || query) },
            { name: 'Hugging Face', method: () => searchWithHuggingFace(processedQuery.enhanced || query) },
            { name: 'Google Search', method: () => searchWithGoogleAPI(processedQuery.searchTerms || query) },
            { name: 'Wikipedia', method: () => searchWikipedia(processedQuery.searchTerms || query) },
            { name: 'DuckDuckGo', method: () => searchWithDuckDuckGo(processedQuery.searchTerms || query) },
            { name: 'NewsAPI', method: () => searchWithNewsAPI(processedQuery.searchTerms || query) }
        ];
        
        for (const { name, method } of searchMethods) {
            try {
                console.log(`Trying ${name} with NLP processing...`);
                const result = await method();
                if (result && result.trim().length > 10) {
                    console.log(`${name} search successful`);
                    return await enhanceResponseWithNLP(result, query);
                }
                console.log(`${name} search returned no results`);
            } catch (error) {
                console.error(`${name} search failed:`, error);
                continue;
            }
        }
        
        console.log('All advanced methods failed, using intelligent fallback');
        return getEnhancedFallbackResponse(query);
    } catch (error) {
        console.error('All search methods failed:', error);
        return getEnhancedFallbackResponse(query);
    }
}

// Advanced NLP query preprocessing
async function preprocessQueryWithNLP(query) {
    const lowerQuery = query.toLowerCase();
    
    // Intent classification
    const intent = classifyIntent(query);
    
    // Entity extraction
    const entities = extractEntities(query);
    
    // Query enhancement based on intent and entities
    let enhanced = query;
    let searchTerms = query;
    
    // Enhance based on intent
    switch (intent) {
        case 'factual':
            enhanced = `Provide factual information about: ${query}`;
            break;
        case 'current_events':
            enhanced = `What is the latest information about: ${query}`;
            searchTerms = `${query} latest news 2024`;
            break;
        case 'technical':
            enhanced = `Explain in detail: ${query}`;
            break;
        case 'comparison':
            enhanced = `Compare and analyze: ${query}`;
            break;
        case 'howto':
            enhanced = `Provide step-by-step instructions for: ${query}`;
            break;
    }
    
    // Add context based on entities
    if (entities.location) {
        searchTerms += ` ${entities.location}`;
    }
    if (entities.person) {
        searchTerms += ` ${entities.person}`;
    }
    if (entities.date) {
        searchTerms += ` ${entities.date}`;
    }
    
    return {
        original: query,
        enhanced: enhanced,
        searchTerms: searchTerms,
        intent: intent,
        entities: entities
    };
}

// Intent classification using pattern matching
function classifyIntent(query) {
    const lowerQuery = query.toLowerCase();
    
    if (/^(what is|define|explain|tell me about)/i.test(query)) {
        return 'factual';
    }
    if (/^(how to|how do|steps to)/i.test(query)) {
        return 'howto';
    }
    if (/(current|latest|recent|today|now|2024)/i.test(query)) {
        return 'current_events';
    }
    if (/(vs|versus|compare|difference|better)/i.test(query)) {
        return 'comparison';
    }
    if (/(code|programming|algorithm|function|class)/i.test(query)) {
        return 'technical';
    }
    
    return 'general';
}

// Entity extraction
function extractEntities(query) {
    const entities = {
        person: null,
        location: null,
        organization: null,
        date: null
    };
    
    // Person patterns
    const personPatterns = [
        /who is ([A-Z][a-z]+ [A-Z][a-z]+)/i,
        /(prime minister|president|ceo|founder) of/i
    ];
    
    // Location patterns
    const locationPatterns = [
        /(nepal|india|usa|china|japan|uk|france|germany)/i,
        /in ([A-Z][a-z]+)/i
    ];
    
    // Date patterns
    const datePatterns = [
        /(2024|2023|today|yesterday|current|latest|recent)/i
    ];
    
    personPatterns.forEach(pattern => {
        const match = query.match(pattern);
        if (match) entities.person = match[1] || match[0];
    });
    
    locationPatterns.forEach(pattern => {
        const match = query.match(pattern);
        if (match) entities.location = match[1] || match[0];
    });
    
    datePatterns.forEach(pattern => {
        const match = query.match(pattern);
        if (match) entities.date = match[1] || match[0];
    });
    
    return entities;
}

// OpenAI API integration for intelligent responses
async function searchWithOpenAI(query) {
    const API_KEY = API_CONFIG.OPENAI_API_KEY;
    
    if (!API_KEY || API_KEY === 'your-openai-api-key-here') {
        return null;
    }
    
    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'gpt-4',
                messages: [
                    {
                        role: 'system',
                        content: 'You are an advanced AI assistant with expertise in all fields. Provide comprehensive, accurate, and detailed answers. Include specific facts, examples, and current information. Format responses clearly with proper structure.'
                    },
                    {
                        role: 'user',
                        content: query
                    }
                ],
                max_tokens: 800,
                temperature: 0.3
            })
        });
        
        if (!response.ok) {
            throw new Error(`OpenAI API error: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.choices && data.choices[0] && data.choices[0].message) {
            const content = data.choices[0].message.content.trim();
            return content;
        }
    } catch (error) {
        console.error('OpenAI search error:', error);
    }
    
    return null;
}

// Google Gemini Pro API integration
async function searchWithGemini(query) {
    const API_KEY = API_CONFIG.GEMINI_API_KEY;
    
    if (!API_KEY || API_KEY === 'your-gemini-api-key-here') {
        return null;
    }
    
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: `You are an expert AI assistant. Provide comprehensive, accurate, and detailed information about: ${query}. Include specific facts, current data, and relevant context. Structure your response clearly.`
                    }]
                }],
                generationConfig: {
                    temperature: 0.3,
                    topK: 40,
                    topP: 0.95,
                    maxOutputTokens: 1024
                }
            })
        });
        
        if (!response.ok) {
            throw new Error(`Gemini API error: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.candidates && data.candidates[0] && data.candidates[0].content) {
            const content = data.candidates[0].content.parts[0].text.trim();
            return content;
        }
    } catch (error) {
        console.error('Gemini search error:', error);
    }
    
    return null;
}

// Cohere API integration for advanced NLP
async function searchWithCohere(query) {
    const API_KEY = API_CONFIG.COHERE_API_KEY;
    
    if (!API_KEY || API_KEY === 'your-cohere-api-key-here') {
        return null;
    }
    
    try {
        const response = await fetch('https://api.cohere.ai/v1/generate', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${API_KEY}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: 'command',
                prompt: `Answer this question comprehensively with accurate, detailed information: ${query}`,
                max_tokens: 800,
                temperature: 0.3,
                k: 0,
                stop_sequences: [],
                return_likelihoods: 'NONE'
            })
        });
        
        if (!response.ok) {
            throw new Error(`Cohere API error: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.generations && data.generations[0]) {
            const content = data.generations[0].text.trim();
            return content;
        }
    } catch (error) {
        console.error('Cohere search error:', error);
    }
    
    return null;
}

// Hugging Face Transformers API integration
async function searchWithHuggingFace(query) {
    try {
        // Use free Hugging Face Inference API
        const response = await fetch('https://api-inference.huggingface.co/models/microsoft/DialoGPT-large', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                inputs: `Question: ${query}\nAnswer:`,
                parameters: {
                    max_length: 500,
                    temperature: 0.3,
                    do_sample: true
                }
            })
        });
        
        if (!response.ok) {
            throw new Error(`Hugging Face API error: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data && data[0] && data[0].generated_text) {
            const content = data[0].generated_text.replace(`Question: ${query}\nAnswer:`, '').trim();
            return content;
        }
    } catch (error) {
        console.error('Hugging Face search error:', error);
    }
    
    return null;
}

// Enhanced response processing with NLP
async function enhanceResponseWithNLP(response, originalQuery) {
    // Add context and formatting based on query intent
    const intent = classifyIntent(originalQuery);
    
    let enhancedResponse = response;
    
    // Add relevant context based on intent
    switch (intent) {
        case 'current_events':
            enhancedResponse += '\n\n💡 *This information is current as of the search date. For the very latest updates, check recent news sources.*';
            break;
        case 'technical':
            enhancedResponse += '\n\n🔧 *For more technical details or implementation examples, feel free to ask follow-up questions.*';
            break;
        case 'factual':
            enhancedResponse += '\n\n📚 *This information is based on reliable sources. Let me know if you need more specific details.*';
            break;
    }
    
    return enhancedResponse;
}

// News API integration for current events
async function searchWithNewsAPI(query) {
    const API_KEY = API_CONFIG.NEWS_API_KEY;
    
    if (!API_KEY || API_KEY === 'your-news-api-key-here') {
        return null;
    }
    
    try {
        const url = `https://newsdata.io/api/1/news?apikey=${API_KEY}&q=${encodeURIComponent(query)}&language=en&size=3`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`News API error: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.results && data.results.length > 0) {
            const topArticle = data.results[0];
            const title = topArticle.title || 'News Article';
            const description = topArticle.description || 'No description available';
            const source = topArticle.source_id || 'News Source';
            
            return `📰 **${title}**\n\n${description}`;
        }
    } catch (error) {
        console.error('News API search error:', error);
    }
    
    return null;
}

// Enhanced fallback response system
function getEnhancedFallbackResponse(query) {
    const lowerQuery = query.toLowerCase();
    
    // Science and technology topics
    if (lowerQuery.includes('physics') || lowerQuery.includes('chemistry') || lowerQuery.includes('biology')) {
        return `🔬 **Science Query Detected**\n\nI understand you're asking about ${query}. While I couldn't fetch the latest information from my search sources, I recommend:\n\n• Check scientific journals and databases\n• Visit educational websites like Khan Academy or Coursera\n• Consult peer-reviewed research papers\n\nPlease try rephrasing your question or check your internet connection.`;
    }
    
    // Programming and code topics
    if (lowerQuery.includes('code') || lowerQuery.includes('programming') || lowerQuery.includes('javascript') || lowerQuery.includes('python') || lowerQuery.includes('html') || lowerQuery.includes('css')) {
        return `💻 **Programming Query Detected**\n\nI understand you're asking about ${query}. For coding help, I recommend:\n\n• Stack Overflow for specific problems\n• GitHub for code examples\n• Official documentation\n• MDN Web Docs for web technologies\n\nPlease try rephrasing your question or check your internet connection.`;
    }
    
    // Current events and news
    if (lowerQuery.includes('current') || lowerQuery.includes('latest') || lowerQuery.includes('news') || lowerQuery.includes('today') || lowerQuery.includes('recent')) {
        return `📺 **Current Events Query**\n\nI understand you're asking about ${query}. For the latest information:\n\n• Check reputable news sources\n• Visit official government websites\n• Use social media for real-time updates\n• Try news aggregators like Google News\n\nPlease try rephrasing your question or check your internet connection.`;
    }
    
    // General fallback
    return `🔍 **Search Unavailable**\n\nI tried multiple sources to answer "${query}" but couldn't retrieve current information. This might be due to:\n\n• Network connectivity issues\n• API rate limits\n• The topic being very recent or specialized\n\nPlease try:\n• Rephrasing your question\n• Checking your internet connection\n• Trying again in a few minutes\n\nI'm designed to search the web for accurate, up-to-date information, so please try again!`;
}

async function searchWithGoogleAPI(query) {
    const API_KEY = API_CONFIG.GOOGLE_API_KEY;
    const SEARCH_ENGINE_ID = API_CONFIG.GOOGLE_SEARCH_ENGINE_ID;
    
    if (!API_KEY || !SEARCH_ENGINE_ID || API_KEY === 'your-google-api-key-here' || SEARCH_ENGINE_ID === 'your-search-engine-id-here') {
        console.log('Google API credentials not configured properly');
        return null;
    }
    
    try {
        const url = `https://www.googleapis.com/customsearch/v1?key=${API_KEY}&cx=${SEARCH_ENGINE_ID}&q=${encodeURIComponent(query)}&num=5`;
        console.log('Attempting Google search for:', query);
        const response = await fetch(url);
        
        if (!response.ok) {
            console.error(`Google API error: ${response.status} - ${response.statusText}`);
            const errorData = await response.text();
            console.error('Error details:', errorData);
            throw new Error(`Google API error: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Google search response:', data);
        
        if (data.items && data.items.length > 0) {
            // Get the most relevant result
            const topResult = data.items[0];
            let snippet = topResult.snippet || 'No description available';
            const title = topResult.title || 'Untitled';
            const link = topResult.link || '';
            
            // Clean up the snippet for better readability
            snippet = snippet.replace(/\s+/g, ' ').trim();
            if (snippet.length > 400) {
                snippet = snippet.substring(0, 400) + '...';
            }
            
            // Format the response
            let formattedResponse = `🌐 **${title}**\n\n${snippet}`;
            
            // Add additional context if available
            if (data.searchInformation && data.searchInformation.totalResults) {
                const totalResults = parseInt(data.searchInformation.totalResults);
                if (totalResults > 1000) {
                    formattedResponse += `\n\n*Found ${totalResults.toLocaleString()} results*`;
                }
            }
            
            
            return formattedResponse;
        } else {
            console.log('No results found in Google search');
            return null;
        }
    } catch (error) {
        console.error('Google search error:', error);
        
        // If rate limited or quota exceeded, try alternative API key
        if (error.message.includes('429') || error.message.includes('quota')) {
            console.log('Google API quota exceeded, trying alternative key');
            return await searchWithGoogleAPIAlt(query);
        }
        return null;
    }
}

// Alternative Google API search
async function searchWithGoogleAPIAlt(query) {
    const API_KEY = API_CONFIG.GOOGLE_API_KEY_ALT;
    const SEARCH_ENGINE_ID = API_CONFIG.GOOGLE_SEARCH_ENGINE_ID;
    
    if (!API_KEY || !SEARCH_ENGINE_ID) {
        return null;
    }
    
    try {
        const url = `https://www.googleapis.com/customsearch/v1?key=${API_KEY}&cx=${SEARCH_ENGINE_ID}&q=${encodeURIComponent(query)}&num=3`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`Google Alt API error: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.items && data.items.length > 0) {
            const topResult = data.items[0];
            let snippet = topResult.snippet || 'No description available';
            const title = topResult.title || 'Untitled';
            
            snippet = snippet.replace(/\s+/g, ' ').trim();
            if (snippet.length > 400) {
                snippet = snippet.substring(0, 400) + '...';
            }
            
            return `🌐 **${title}**\n\n${snippet}`;
        }
    } catch (error) {
        console.error('Google Alt search error:', error);
    }
    
    return null;
}

// DuckDuckGo Instant Answer API
async function searchWithDuckDuckGo(query) {
    try {
        const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('DuckDuckGo API request failed');
        }
        
        const data = await response.json();
        
        if (data.AbstractText) {
            return `**${data.Heading || 'Search Result'}**\n\n${data.AbstractText}`;
        }
        
        if (data.Answer) {
            return `**Answer:** ${data.Answer}`;
        }
        
        if (data.Definition) {
            return `**Definition:** ${data.Definition}`;
        }
    } catch (error) {
        console.error('DuckDuckGo search error:', error);
        return null;
    }
    
    return null;
}

// Bing Search API integration
async function searchWithBing(query) {
    try {
        // Use API key from config file
        const API_KEY = typeof API_CONFIG !== 'undefined' ? API_CONFIG.BING_API_KEY : 'YOUR_BING_API_KEY_HERE';
        
        if (API_KEY === 'YOUR_BING_API_KEY_HERE' || !API_KEY) {
            console.log('Bing API key not configured, skipping Bing search');
            return null;
        }
        
        const url = `https://api.bing.microsoft.com/v7.0/search?q=${encodeURIComponent(query)}&count=3`;
        const response = await fetch(url, {
            headers: {
                'Ocp-Apim-Subscription-Key': API_KEY
            }
        });
        
        if (!response.ok) {
            throw new Error('Bing API request failed');
        }
        
        const data = await response.json();
        
        if (data.webPages && data.webPages.value && data.webPages.value.length > 0) {
            const topResult = data.webPages.value[0];
            return `**${topResult.name}**\n\n${topResult.snippet}`;
        }
    } catch (error) {
        console.error('Bing Search API error:', error);
        return null;
    }
    
    return null;
}

// Enhanced knowledge base with direct answers for common queries
function getBasicKnowledgeResponse(query) {
    const lowerQuery = query.toLowerCase();
    
    // Handle math calculations
    const mathResult = calculateMath(query);
    if (mathResult) {
        return mathResult;
    }
    
    // Direct answers for common technical terms
    if (lowerQuery.includes('machine learning') || lowerQuery === 'ml' || lowerQuery === 'what is ml') {
        return `🤖 **Machine Learning (ML)**\n\nMachine Learning is a subset of artificial intelligence (AI) that enables computers to learn and make decisions from data without being explicitly programmed. Key concepts:\n\n• **Supervised Learning**: Training with labeled data\n• **Unsupervised Learning**: Finding patterns in unlabeled data\n• **Deep Learning**: Neural networks with multiple layers\n• **Applications**: Image recognition, natural language processing, recommendation systems\n\n*Common algorithms: Linear regression, decision trees, neural networks, support vector machines*`;
    }
    
    // Handle creator questions
    if (lowerQuery.includes('who made you') || lowerQuery.includes('who created you') || lowerQuery.includes('your creator')) {
        return `👨‍💻 I am an AI assistant created by **Anup Upreti** - a skilled software developer specializing in AI and web development. I'm designed to help you with questions using live web search and intelligent responses.`;
    }
    
    // Handle basic greetings
    if (/^(hello|hi|hey)$/i.test(lowerQuery.trim())) {
        return `👋 Hello! I'm your AI assistant. Ask me anything and I'll provide accurate, up-to-date information!`;
    }
    
    // For everything else, return null to force web search
    return null;
}

// Advanced math calculation processor with complex math support
function calculateMath(expression) {
    try {
        // Handle basic arithmetic first
        const cleanExpr = expression.replace(/[^0-9+\-*/().\s]/g, '');
        if (/^[\d+\-*/().\s]+$/.test(cleanExpr)) {
            const result = Function('"use strict"; return (' + cleanExpr + ')')();
            if (typeof result === 'number' && !isNaN(result)) {
                return `🧮 **${expression} = ${result}**`;
            }
        }
        
        // Advanced math using math.js library if available
        if (typeof math !== 'undefined') {
            try {
                const result = math.evaluate(expression);
                if (result !== undefined && result !== null) {
                    return `🧮 **${expression} = ${result}**\n\n*Advanced calculation using Math.js*`;
                }
            } catch (mathError) {
                console.log('Math.js evaluation failed:', mathError);
            }
        }
        
        // Handle scientific notation and complex expressions
        const scientificPatterns = [
            /(\d+\.?\d*)\s*\*\s*10\s*\^\s*([+-]?\d+)/g,
            /(\d+\.?\d*)[eE]([+-]?\d+)/g
        ];
        
        let processedExpr = expression;
        scientificPatterns.forEach(pattern => {
            processedExpr = processedExpr.replace(pattern, (match, base, exp) => {
                return `${base} * Math.pow(10, ${exp})`;
            });
        });
        
        // Try to evaluate processed expression
        if (processedExpr !== expression) {
            try {
                const result = Function('"use strict"; return (' + processedExpr + ')')();
                if (typeof result === 'number' && !isNaN(result)) {
                    return `🧮 **${expression} = ${result}**\n\n*Scientific notation calculation*`;
                }
            } catch (sciError) {
                console.log('Scientific calculation failed:', sciError);
            }
        }
        
    } catch (error) {
        console.error('Math calculation error:', error);
    }
    
    return null;
}

// Main AI Response Function with Translation Support
async function composeAnswer(userMessage) {
    // Store conversation in memory
    conversationMemory.push({
        user: userMessage,
        timestamp: new Date().toISOString()
    });
    
    // Check if we should search the web
    if (shouldSearchWeb(userMessage)) {
        const searchResult = await performWebSearch(userMessage);
        if (searchResult) {
            return searchResult;
        }
    }
    
    // Fallback to basic knowledge
    return getBasicKnowledgeResponse(userMessage) || 
           "I'd be happy to help! Could you please rephrase your question?";
}

// Input Handling
function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

async function sendMessage(userMessage = null) {
    let message;
    
    if (userMessage) {
        // Called from regenerate button
        message = userMessage;
    } else {
        // Called from input field
        const input = document.getElementById('messageInput');
        message = input.value.trim();
        
        if (!message || isTyping) return;
        input.value = '';
        addMessage('user', message);
    }
    
    // Show typing indicator
    showTypingIndicator();
    
    try {
        const response = await composeAnswer(message);
        hideTypingIndicator();
        addMessage('assistant', response);
    } catch (error) {
        hideTypingIndicator();
        addMessage('assistant', `Sorry, I encountered an error: ${error.message}`);
    }
}

function showTypingIndicator() {
    isTyping = true;
    const container = document.getElementById('chatContainer');
    const indicator = document.createElement('div');
    indicator.id = 'typingIndicator';
    indicator.className = 'message assistant';
    indicator.innerHTML = `
        <div class="avatar assistant">🤖</div>
        <div class="message-content">
            <div class="typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        </div>
    `;
    container.appendChild(indicator);
    container.scrollTop = container.scrollHeight;
}

function hideTypingIndicator() {
    isTyping = false;
    const indicator = document.getElementById('typingIndicator');
    if (indicator) indicator.remove();
}

// Render messages in chat container
function renderMessages() {
    const container = document.getElementById('chatContainer');
    
    if (currentMessages.length === 0) {
        container.innerHTML = `
            <div class="message assistant">
                <div class="message-content">
                    <p>👋 <strong>Hello! Welcome!</strong> I'm your AI assistant.</p>
                    <p>🔍 <strong>Dynamic Search:</strong> I search the web in real-time for accurate answers</p>
                    <p>🎤 <strong>Voice Support:</strong> Speak naturally - I understand you!</p>
                    <p>💬 <strong>Ready to help!</strong> Ask me anything and I'll find the latest information!</p>
                    <div class="message-controls">
                        <button class="control-btn" onclick="copyMessage(this)">📋 Copy</button>
                        <button class="control-btn" onclick="regenerateMessage(this)">🔄 Regenerate</button>
                    </div>
                </div>
            </div>
        `;
        return;
    }
    
    let html = '';
    currentMessages.forEach(message => {
        const isUser = message.role === 'user';
        const role = message.role;
        const content = message.content;
        
        html += `
            <div class="message ${role}" data-message-id="${message.id}">
                <div class="avatar ${role}">${role === 'user' ? '👤' : '🤖'}</div>
                <div class="message-content">
                    <p>${content}</p>
                    ${!isUser ? `
                        <div class="message-controls">
                            <button class="control-btn" onclick="copyMessage(this)">📋 Copy</button>
                            <button class="control-btn" onclick="regenerateMessage(this)">🔄 Regenerate</button>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
    container.scrollTop = container.scrollHeight;
}

// Format message content with markdown-like formatting
function formatMessageContent(content) {
    return content
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\n/g, '<br>');
}

// Theme Functions
function toggleThemeMenu() {
    const themeMenu = document.getElementById('themeMenu');
    if (themeMenu) {
        themeMenu.classList.toggle('show');
    }
}

function setTheme(theme) {
    document.body.setAttribute('data-theme', theme);
    localStorage.setItem('selectedTheme', theme);
    
    // Hide theme menu after selection
    const themeMenu = document.getElementById('themeMenu');
    if (themeMenu) {
        themeMenu.classList.remove('show');
    }
}

// Load saved theme on page load
function loadSavedTheme() {
    const savedTheme = localStorage.getItem('selectedTheme') || 'light';
    document.body.setAttribute('data-theme', savedTheme);
}

// Utility Functions
function copyMessage(button) {
    const messageContent = button.closest('.message-content');
    const text = messageContent.querySelector('p, div').innerText;
    navigator.clipboard.writeText(text).then(() => {
        button.innerHTML = '✅ Copied';
        setTimeout(() => {
            button.innerHTML = '📋 Copy';
        }, 2000);
    });
}

function regenerateMessage(button) {
    const messageElement = button.closest('.message');
    
    // Find the last user message to regenerate response for
    let lastUserMessage = null;
    for (let i = currentMessages.length - 1; i >= 0; i--) {
        if (currentMessages[i].role === 'user') {
            lastUserMessage = currentMessages[i].content;
            break;
        }
    }
    
    if (lastUserMessage) {
        // Remove the assistant message being regenerated
        if (messageElement && messageElement.classList.contains('assistant')) {
            messageElement.remove();
            // Also remove from currentMessages array
            const messageId = messageElement.dataset.messageId;
            currentMessages = currentMessages.filter(msg => msg.id !== messageId);
        }
        
        // Send the message again to get a new response
        sendMessage(lastUserMessage);
    }
}

function openSettings() {
    alert('Settings panel coming soon! 🔧\n\nCurrent features:\n• Multilingual support (Nepali & English)\n• Voice recognition\n• Natural conversation');
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('🤖 Advanced AI Assistant initialized successfully!');
    console.log('🧠 Multi-model NLP: GPT-4, Gemini Pro, Cohere, Hugging Face');
    console.log('🎤 Voice recognition available');
    console.log('🔍 Advanced search with intelligent preprocessing');
});
