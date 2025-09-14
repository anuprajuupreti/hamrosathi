// API Configuration File
// Add your API keys here to enable dynamic search functionality

const API_CONFIG = {
    // Google Custom Search API
    GOOGLE_API_KEY: 'AIzaSyCz6IW48uLukc9E0fd0MySk8PMeWT59foI',
    GOOGLE_SEARCH_ENGINE_ID: 'e4a2ca9bd48f7491a',
    
    // Alternative Google API key
    GOOGLE_API_KEY_ALT: 'AIzaSyAaDiMSw8a_rCMR4oAc8EA1mGZgHaBFUIg',
    
    // Bing Search API
    BING_API_KEY: 'your-bing-api-key-here',
    
    // OpenAI API
    OPENAI_API_KEY: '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',
    
    // Gemini API
    GEMINI_API_KEY: 'AIzaSyD6ky2B-vsEwcH_lhn-LgCS_cOVc9Mp-kI',
    
    // Cohere API
    COHERE_API_KEY: 'fXEdtWHFxJnVZb4FOWLoqJC4skDhxh0VRk9XH9Hq',
    
    // Super Dev AI APIs
    SUPER_DEV_AI_KEY: 'c0b40eeb101111fe1b0a54cba687152056d492ab',
    SUPER_DEV_KEY: 'e352739f223a892c6e6a37bfb8cbf633414a2894',
    
    // News API (optional for news-related queries)
    NEWS_API_KEY: 'pub_fb931436651f40b99c8c2074a238e975',
    NEWS_API_KEY_ALT: 'pub_ea713c8623574982a22bce78bd230413',
    
    // Removed translation functionality
};

// Export for use in main script
if (typeof module !== 'undefined' && module.exports) {
    module.exports = API_CONFIG;
}
