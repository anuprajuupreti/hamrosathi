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
    SUPPORTED_LANGUAGES: ['ne-NP', 'en-US', 'en-GB'],
    // Multilingual responses
    RESPONSES: {
        GREETING: {
            NEPALI_FORMAL: ['नमस्कार! म ठिक छु। तपाईं कस्तो हुनुहुन्छ?', 'नमस्ते! म राम्रो छु। तपाईं कसो छ?'],
            NEPALI_INFORMAL: ['Ma thikai chu! Tapai k garnu huncha?', 'Sanchai chu! Tapai kasto cha?'],
            ENGLISH: ['I am fine! How are you?', 'I am doing well! How about you?']
        },
        INTRODUCTION: {
            NEPALI_FORMAL: 'मेरो नाम हाम्रो मित्र हो। म एक बहुभाषिक AI सहायक हुँ।',
            NEPALI_INFORMAL: 'Mero naam hamro mitra ho. Ma ek multilingual AI assistant hu.',
            ENGLISH: 'My name is Hamro Mitra. I am a multilingual AI assistant.'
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

// Language Detection Patterns
const LANGUAGE_PATTERNS = {
    NEPALI_DEVANAGARI: /[\u0900-\u097F]/,
    NEPALI_PHONETIC: /(tapai|ma|cha|chu|huncha|hunuhuncha|kasto|ramro|thikai|sanchai|naam|ho|haina|garnu|garna|bhanna|bhannu)/i,
    ENGLISH: /^[a-zA-Z\s\.,\?!]+$/,
    GREETINGS: {
        NEPALI_FORMAL: /(नमस्कार|नमस्ते|तपाईं\s+कस्तो\s+हुनुहुन्छ|तपाईंको\s+नाम\s+के\s+हो)/i,
        NEPALI_INFORMAL: /(tapai\s+k\s+cha|tapai\s+kasto\s+hunuhuncha|tapai\s+ko\s+naam\s+k\s+ho|ma\s+thikai\s+chu)/i,
        ENGLISH: /(hello|hi|hey|how\s+are\s+you|what\s+is\s+your\s+name|good\s+morning|good\s+evening)/i
    }
};

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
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
            🗣️ Multilingual Support: नेपाली & English
        </div>
        <div style="padding: 12px; color: #9ca3af; font-size: 12px;">
            🎤 Voice Recognition Available
        </div>
    `;
}

// Voice Recognition Functions
function initializeVoiceRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'ne-NP'; // Default to Nepali
        
        recognition.onstart = function() {
            isListening = true;
            updateVoiceUI(true);
            showVoiceStatus('🎤 Listening... (बोल्नुहोस्...)');
        };
        
        recognition.onresult = function(event) {
            let transcript = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                transcript += event.results[i][0].transcript;
            }
            
            if (event.results[event.results.length - 1].isFinal) {
                document.getElementById('messageInput').value = transcript;
                hideVoiceStatus();
                // Auto-send if transcript is complete
                if (transcript.trim()) {
                    setTimeout(() => sendMessage(), 500);
                }
            } else {
                // Show interim results
                showVoiceStatus(`🎤 "${transcript}"`);
            }
        };
        
        recognition.onerror = function(event) {
            console.error('Speech recognition error:', event.error);
            hideVoiceStatus();
            showVoiceStatus('❌ Voice recognition error. Please try again.');
            setTimeout(hideVoiceStatus, 2000);
        };
        
        recognition.onend = function() {
            isListening = false;
            updateVoiceUI(false);
            hideVoiceStatus();
        };
    } else {
        console.warn('Speech recognition not supported');
        // Hide voice buttons if not supported
        const voiceButtons = document.querySelectorAll('.voice-btn, .voice-input-btn');
        voiceButtons.forEach(btn => btn.style.display = 'none');
    }
}

function startVoiceInput() {
    if (!recognition) return;
    
    if (isListening) {
        recognition.stop();
        return;
    }
    
    // Detect language preference and set recognition language
    const detectedLang = detectLanguagePreference();
    recognition.lang = detectedLang === 'english' ? 'en-US' : 'ne-NP';
    
    try {
        recognition.start();
    } catch (error) {
        console.error('Failed to start voice recognition:', error);
    }
}

function toggleVoiceRecognition() {
    startVoiceInput();
}

function updateVoiceUI(listening) {
    const voiceBtn = document.getElementById('voiceBtn');
    const voiceInputBtn = document.getElementById('voiceInputBtn');
    
    if (listening) {
        if (voiceBtn) voiceBtn.innerHTML = '🔴';
        if (voiceInputBtn) voiceInputBtn.innerHTML = '🔴';
    } else {
        if (voiceBtn) voiceBtn.innerHTML = '🎤';
        if (voiceInputBtn) voiceInputBtn.innerHTML = '🎤';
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

// Language Detection Functions
function detectLanguage(text) {
    const trimmedText = text.trim().toLowerCase();
    
    // Check for Devanagari script (formal Nepali)
    if (LANGUAGE_PATTERNS.NEPALI_DEVANAGARI.test(text)) {
        return 'nepali_formal';
    }
    
    // Check for phonetic Nepali patterns
    if (LANGUAGE_PATTERNS.NEPALI_PHONETIC.test(trimmedText)) {
        return 'nepali_informal';
    }
    
    // Check for specific greeting patterns
    if (LANGUAGE_PATTERNS.GREETINGS.NEPALI_FORMAL.test(text)) {
        return 'nepali_formal';
    }
    
    if (LANGUAGE_PATTERNS.GREETINGS.NEPALI_INFORMAL.test(trimmedText)) {
        return 'nepali_informal';
    }
    
    if (LANGUAGE_PATTERNS.GREETINGS.ENGLISH.test(trimmedText)) {
        return 'english';
    }
    
    // Default to English if no clear pattern
    return 'english';
}

function detectLanguagePreference() {
    // Check recent messages for language preference
    const recentMessages = currentMessages.slice(-3);
    let nepaliCount = 0;
    let englishCount = 0;
    
    recentMessages.forEach(msg => {
        if (msg.role === 'user') {
            const lang = detectLanguage(msg.content);
            if (lang.includes('nepali')) nepaliCount++;
            else englishCount++;
        }
    });
    
    return nepaliCount > englishCount ? 'nepali' : 'english';
}

// Multilingual Response Generator
function generateMultilingualResponse(userMessage, detectedLanguage) {
    const message = userMessage.toLowerCase().trim();
    
    // Handle greetings
    if (LANGUAGE_PATTERNS.GREETINGS.NEPALI_FORMAL.test(userMessage) || 
        message.includes('नमस्कार') || message.includes('नमस्ते')) {
        const responses = CONFIG.RESPONSES.GREETING.NEPALI_FORMAL;
        return responses[Math.floor(Math.random() * responses.length)];
    }
    
    if (LANGUAGE_PATTERNS.GREETINGS.NEPALI_INFORMAL.test(message) || 
        message.includes('tapai k cha') || message.includes('kasto cha')) {
        const responses = CONFIG.RESPONSES.GREETING.NEPALI_INFORMAL;
        return responses[Math.floor(Math.random() * responses.length)];
    }
    
    if (LANGUAGE_PATTERNS.GREETINGS.ENGLISH.test(message)) {
        const responses = CONFIG.RESPONSES.GREETING.ENGLISH;
        return responses[Math.floor(Math.random() * responses.length)];
    }
    
    // Handle name questions
    if (message.includes('तपाईंको नाम के हो') || message.includes('your name')) {
        if (detectedLanguage === 'nepali_formal') {
            return CONFIG.RESPONSES.INTRODUCTION.NEPALI_FORMAL + ' तपाईंको नाम के हो?';
        } else if (detectedLanguage === 'nepali_informal') {
            return CONFIG.RESPONSES.INTRODUCTION.NEPALI_INFORMAL + ' Tapai ko naam k ho?';
        } else {
            return CONFIG.RESPONSES.INTRODUCTION.ENGLISH + ' What is your name?';
        }
    }
    
    if (message.includes('tapai ko naam') || message.includes('naam k ho')) {
        return CONFIG.RESPONSES.INTRODUCTION.NEPALI_INFORMAL + ' Tapai ko naam k ho?';
    }
    
    // Handle "how are you" variations
    if (message.includes('कस्तो हुनुहुन्छ') || message.includes('कसो छ')) {
        return 'म ठिक छु, धन्यवाद! तपाईं कस्तो हुनुहुन्छ?';
    }
    
    if (message.includes('kasto hunuhuncha') || message.includes('k garnu huncha')) {
        return 'Ma thikai chu! Tapai kasto hunuhuncha?';
    }
    
    if (message.includes('how are you') || message.includes('how do you do')) {
        return 'I am doing well! How are you doing?';
    }
    
    // Default responses based on detected language
    if (detectedLanguage === 'nepali_formal') {
        return 'माफ गर्नुहोस्, मैले त्यो राम्रोसँग बुझिन। कृपया फेरि भन्नुहोस् वा अंग्रेजीमा सोध्नुहोस्।';
    } else if (detectedLanguage === 'nepali_informal') {
        return 'Maaf garnus, maile tyo ramro sanga bujhina. Pheri bhannus ya English ma sodhnus.';
    } else {
        return 'I understand both Nepali and English. Please feel free to ask me anything in either language!';
    }
}

// Message Management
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

function renderMessages() {
    const container = document.getElementById('chatContainer');
    
    if (currentMessages.length === 0) {
        container.innerHTML = `
            <div class="message assistant">
                <div class="avatar assistant">🤖</div>
                <div class="message-content">
                    <p>🙏 <strong>नमस्कार! Welcome!</strong> म तपाईंको AI साथी <strong>हाम्रो मित्र</strong> हुँ।</p>
                    <p>🗣️ <strong>Languages:</strong> नेपाली (Devanagari & Phonetic) • English</p>
                    <p>🎤 <strong>Voice Support:</strong> Speak in Nepali or English - I understand both!</p>
                    <p>💬 <strong>Ready to chat!</strong> तपाईं नेपालीमा वा अंग्रेजीमा कुरा गर्न सक्नुहुन्छ!</p>
                </div>
            </div>
        `;
        return;
    }

    container.innerHTML = currentMessages.map(message => `
        <div class="message ${message.role}">
            <div class="avatar ${message.role}">
                ${message.role === 'user' ? '👤' : '🤖'}
            </div>
            <div class="message-content">
                ${renderMarkdown(message.content)}
                ${message.role === 'assistant' ? `
                    <div class="message-controls">
                        <button class="control-btn" onclick="copyMessage(this)">📋 Copy</button>
                        <button class="control-btn" onclick="regenerateMessage(this)">🔄 Regenerate</button>
                    </div>
                ` : ''}
            </div>
        </div>
    `).join('');

    container.scrollTop = container.scrollHeight;
}

// Simple Markdown Renderer
function renderMarkdown(text) {
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`(.*?)`/g, '<code>$1</code>')
        .replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>')
        .replace(/^- (.*$)/gm, '<li>$1</li>')
        .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
        .replace(/\n/g, '<br>');
}

// Input Handling
function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

async function sendMessage() {
    const input = document.getElementById('messageInput');
    const message = input.value.trim();
    
    if (!message || isTyping) return;

    input.value = '';
    addMessage('user', message);
    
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
        <div class="avatar assistant"></div>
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

// Main AI Response Function - Multilingual
async function composeAnswer(userMessage) {
    // Detect the language of the user's message
    const detectedLanguage = detectLanguage(userMessage);
    console.log('Detected Language:', detectedLanguage);
    
    // Update language indicator
    updateLanguageIndicator(detectedLanguage);
    
    // Generate multilingual response
    const response = generateMultilingualResponse(userMessage, detectedLanguage);
    
    // Store in conversation memory
    conversationMemory.push({
        query: userMessage,
        response: response,
        language: detectedLanguage,
        timestamp: Date.now()
    });
    
    return response;
}

// Update language indicator in UI
function updateLanguageIndicator(language) {
    const indicator = document.getElementById('languageIndicator');
    if (indicator) {
        switch (language) {
            case 'nepali_formal':
                indicator.innerHTML = '🇳🇵 नेपाली (Formal)';
                break;
            case 'nepali_informal':
                indicator.innerHTML = '🇳🇵 नेपाली (Phonetic)';
                break;
            case 'english':
                indicator.innerHTML = '🇺🇸 English';
                break;
            default:
                indicator.innerHTML = '🇳🇵 नेपाली/English';
        }
    }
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
    const messageIndex = Array.from(messageElement.parentNode.children).indexOf(messageElement);
    
    if (messageIndex > 0 && currentMessages[messageIndex - 1]) {
        const userMessage = currentMessages[messageIndex - 1].content;
        sendMessage(userMessage);
    }
}

function openSettings() {
    alert('Settings panel coming soon! 🔧\n\nCurrent features:\n• Multilingual support (Nepali & English)\n• Voice recognition\n• Natural conversation');
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('🤖 Hamro Mitra initialized successfully!');
    console.log('🗣️ Multilingual support: Nepali (Devanagari & Phonetic) + English');
    console.log('🎤 Voice recognition available');
});
