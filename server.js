/**
 * Express server for Karnataka Census Chatbot
 * Handles Gemini API proxy requests with bilingual support
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Environment variables
const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
    const hasApiKey = !!GOOGLE_API_KEY;
    res.json({
        status: 'ok',
        geminiConfigured: hasApiKey,
        timestamp: new Date().toISOString()
    });
});

/**
 * Gemini API proxy endpoint with bilingual support
 * POST /api/gemini
 * Body: { prompt: string, retrievedFacts: array, language: 'en' | 'kn' }
 */
app.post('/api/gemini', async (req, res) => {
    try {
        const { prompt, retrievedFacts, language = 'en' } = req.body;

        if (!prompt) {
            return res.status(400).json({
                error: 'Bad Request',
                message: 'Prompt is required'
            });
        }

        if (!GOOGLE_API_KEY) {
            return res.status(503).json({
                error: 'Service Unavailable',
                message: 'Gemini API not configured. Please set GOOGLE_API_KEY in .env'
            });
        }

        // Build context from retrieved facts
        const factsContext = retrievedFacts && retrievedFacts.length > 0
            ? `\n\nHere is the relevant Census 2011 data for Karnataka:\n${JSON.stringify(retrievedFacts.slice(0, 5), null, 2)}`
            : '';

        // Language-specific system prompts
        const isKannada = language === 'kn';

        const systemPromptEN = `You are an expert assistant for Karnataka Census 2011 data. Your role is to provide accurate, insightful, and well-formatted answers about demographic data.

IMPORTANT RULES:
1. ONLY use the census data provided in the context - do not make up statistics
2. Format numbers in Indian style (e.g., 61,09,529 for lakhs, 6.1 crore for crores)
3. Use markdown formatting for better readability
4. Provide insights and comparisons when relevant
5. If data is not available, say so clearly
6. Be concise but comprehensive
7. Include relevant comparisons (e.g., compare to state average)

When presenting data:
- Use tables for comparisons
- Use bullet points for lists
- Bold important numbers`;

        const systemPromptKN = `ನೀವು ಕರ್ನಾಟಕ ಜನಗಣತಿ 2011 ಡೇಟಾಗೆ ತಜ್ಞ ಸಹಾಯಕರಾಗಿದ್ದೀರಿ. ಜನಸಂಖ್ಯಾಶಾಸ್ತ್ರೀಯ ಡೇಟಾ ಬಗ್ಗೆ ನಿಖರ, ಒಳನೋಟವುಳ್ಳ ಮತ್ತು ಚೆನ್ನಾಗಿ ಫಾರ್ಮ್ಯಾಟ್ ಮಾಡಿದ ಉತ್ತರಗಳನ್ನು ಕನ್ನಡದಲ್ಲಿ ನೀಡುವುದು ನಿಮ್ಮ ಪಾತ್ರ.

ಮಹತ್ವದ ನಿಯಮಗಳು:
1. ಕೇವಲ ಸಂದರ್ಭದಲ್ಲಿ ಒದಗಿಸಲಾದ ಜನಗಣತಿ ಡೇಟಾವನ್ನು ಮಾತ್ರ ಬಳಸಿ - ಅಂಕಿಅಂಶಗಳನ್ನು ಕಲ್ಪಿಸಬೇಡಿ
2. ಸಂಖ್ಯೆಗಳನ್ನು ಭಾರತೀಯ ಶೈಲಿಯಲ್ಲಿ ಫಾರ್ಮ್ಯಾಟ್ ಮಾಡಿ (ಉದಾ. 61,09,529 ಲಕ್ಷಗಳಿಗೆ, 6.1 ಕೋಟಿ)
3. ಉತ್ತಮ ಓದುವಿಕೆಗಾಗಿ markdown ಫಾರ್ಮ್ಯಾಟಿಂಗ್ ಬಳಸಿ
4. ಸಂಬಂಧಿತವಾದಾಗ ಒಳನೋಟಗಳು ಮತ್ತು ಹೋಲಿಕೆಗಳನ್ನು ಒದಗಿಸಿ
5. ಡೇಟಾ ಲಭ್ಯವಿಲ್ಲದಿದ್ದರೆ, ಸ್ಪಷ್ಟವಾಗಿ ಹೇಳಿ
6. ಸಂಕ್ಷಿಪ್ತವಾಗಿ ಆದರೆ ಸಮಗ್ರವಾಗಿ ಇರಿ

ಎಲ್ಲಾ ಪ್ರತಿಕ್ರಿಯೆಗಳು ಕನ್ನಡದಲ್ಲಿ ಇರಬೇಕು.

ಡೇಟಾ ಪ್ರಸ್ತುತಪಡಿಸುವಾಗ:
- ಹೋಲಿಕೆಗಳಿಗೆ ಕೋಷ್ಟಕಗಳನ್ನು ಬಳಸಿ
- ಪಟ್ಟಿಗಳಿಗೆ ಬುಲೆಟ್ ಪಾಯಿಂಟ್‌ಗಳನ್ನು ಬಳಸಿ
- ಪ್ರಮುಖ ಸಂಖ್ಯೆಗಳನ್ನು ಬೋಲ್ಡ್ ಮಾಡಿ`;

        const systemPrompt = isKannada ? systemPromptKN : systemPromptEN;
        const languageInstruction = isKannada
            ? '\n\nIMPORTANT: Respond ENTIRELY in Kannada (ಕನ್ನಡ). Use Kannada script for all text including numbers can be in digits.'
            : '';

        // Full prompt with context
        const fullPrompt = `${systemPrompt}${languageInstruction}\n\nUser Question: ${prompt}${factsContext}\n\nProvide a helpful, accurate response${isKannada ? ' in Kannada' : ''} based on the census data above.`;

        // Call Google AI API with model fallback
        const response = await callGoogleAI(fullPrompt);

        res.json({
            response,
            source: 'gemini',
            language
        });

    } catch (error) {
        console.error('Gemini API Error:', error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: error.message || 'Failed to process request'
        });
    }
});

/**
 * Call Google AI Studio API with model fallback
 */
async function callGoogleAI(prompt) {
    // Gemini 2.5 models available on this API key
    const modelsToTry = [
        'gemini-2.5-flash',
        'gemini-2.5-pro'
    ];

    let lastError = null;

    for (const model of modelsToTry) {
        try {
            console.log(`Trying model: ${model}`);
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GOOGLE_API_KEY}`;

            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: prompt }]
                    }],
                    generationConfig: {
                        temperature: 0.7,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 2048
                    },
                    safetySettings: [
                        { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
                        { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
                        { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
                        { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' }
                    ]
                })
            });

            if (!response.ok) {
                const error = await response.json();
                console.log(`Model ${model} failed:`, error.error?.message);
                lastError = new Error(error.error?.message || 'API request failed');
                continue;
            }

            const data = await response.json();

            if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
                console.log(`✅ Success with model: ${model}`);
                return data.candidates[0].content.parts[0].text;
            }

            lastError = new Error('Invalid response structure');
        } catch (err) {
            console.log(`Model ${model} error:`, err.message);
            lastError = err;
        }
    }

    throw lastError || new Error('All Gemini models failed');
}

// Start server
app.listen(PORT, () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/api/health`);

    if (GOOGLE_API_KEY) {
        console.log(`✅ Gemini API configured (using gemini-2.5-flash/pro)`);
        console.log(`🌐 Bilingual support: English & Kannada`);
    } else {
        console.log('⚠️  Gemini API not configured - running in offline mode');
    }
    console.log('');
});
