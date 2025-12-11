/**
 * API service for Gemini integration
 */

const API_BASE = '/api';

/**
 * Call Gemini API through backend proxy
 * @param {string} prompt - User prompt
 * @param {Array} retrievedFacts - Top 5 facts from local search
 * @returns {Promise<Object>} API response
 */
export async function callGeminiAPI(prompt, retrievedFacts) {
    try {
        const response = await fetch(`${API_BASE}/gemini`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                prompt,
                retrievedFacts: retrievedFacts.slice(0, 5) // Limit to top 5 facts
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to call Gemini API');
        }

        return await response.json();
    } catch (error) {
        console.error('Gemini API Error:', error);
        throw error;
    }
}

/**
 * Check if backend API is available
 * @returns {Promise<boolean>}
 */
export async function checkAPIHealth() {
    try {
        const response = await fetch(`${API_BASE}/health`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        return response.ok;
    } catch (error) {
        return false;
    }
}
