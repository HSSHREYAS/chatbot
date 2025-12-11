/**
 * API utilities for Karnataka Census Chatbot
 * Handles Gemini API calls through backend proxy with bilingual support
 */

const API_BASE_URL = 'http://localhost:3001';

/**
 * Check if the API server is healthy
 * @returns {Promise<boolean>} API availability status
 */
export async function checkAPIHealth() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/health`);
        if (response.ok) {
            const data = await response.json();
            return data.geminiConfigured === true;
        }
        return false;
    } catch (error) {
        console.error('API health check failed:', error);
        return false;
    }
}

/**
 * Call Gemini API through backend proxy with language support
 * @param {string} prompt - User query
 * @param {Array} retrievedFacts - Census facts from local search
 * @param {string} language - 'en' for English or 'kn' for Kannada
 * @returns {Promise<Object>} API response
 */
export async function callGeminiAPI(prompt, retrievedFacts = [], language = 'en') {
    try {
        const response = await fetch(`${API_BASE_URL}/api/gemini`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                prompt,
                retrievedFacts,
                language // Pass language to backend
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'API request failed');
        }

        return await response.json();
    } catch (error) {
        console.error('Gemini API call failed:', error);
        throw error;
    }
}
