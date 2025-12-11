/**
 * Kannada Translations for Census Chatbot
 * Contains all UI text and response templates in Kannada
 */

export const kannadaTranslations = {
    // UI Elements
    ui: {
        title: 'ಕರ್ನಾಟಕ ಜನಗಣತಿ 2011',
        subtitle: 'ಅಧಿಕೃತ ಜನಗಣತಿ ಡೇಟಾ ಎಕ್ಸ್‌ಪ್ಲೋರರ್',
        placeholder: 'ಕರ್ನಾಟಕ ಜನಗಣತಿ 2011 ಬಗ್ಗೆ ಕೇಳಿ...',
        settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
        enableGemini: 'ಜೆಮಿನಿ AI ಸಕ್ರಿಯಗೊಳಿಸಿ',
        geminiDesc: 'ಉತ್ತಮ ಪ್ರತಿಕ್ರಿಯೆಗಳಿಗಾಗಿ Google Gemini ಬಳಸಿ',
        offlineMode: 'ಆಫ್‌ಲೈನ್ ಮೋಡ್',
        geminiActive: 'ಜೆಮಿನಿ 2.5 ಸಕ್ರಿಯ',
        serverUnavailable: 'ಬ್ಯಾಕೆಂಡ್ ಸರ್ವರ್ ಲಭ್ಯವಿಲ್ಲ. ಆಫ್‌ಲೈನ್ ಮೋಡ್‌ನಲ್ಲಿ ಚಾಲನೆಯಲ್ಲಿದೆ.',
        stayOffline: 'ಆಫ್‌ಲೈನ್ ಇರಿ',
        enableGeminiBtn: 'ಜೆಮಿನಿ ಸಕ್ರಿಯಗೊಳಿಸಿ',
        consentText: 'ಜೆಮಿನಿ AI ಅನ್ನು ಸಕ್ರಿಯಗೊಳಿಸುವುದರಿಂದ ನಿಮ್ಮ ಪ್ರಶ್ನೆಗಳನ್ನು Google ಸರ್ವರ್‌ಗಳಿಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ.',
        consentWarning: 'ಸಕ್ರಿಯಗೊಳಿಸುವ ಮೂಲಕ, ಬಾಹ್ಯ ಡೇಟಾ ಪ್ರಕ್ರಿಯೆಗೆ ನೀವು ಒಪ್ಪಿಗೆ ನೀಡುತ್ತೀರಿ.'
    },

    // Welcome message
    welcome: `# 🏛️ ಕರ್ನಾಟಕ ಜನಗಣತಿ 2011 ಸಹಾಯಕ

ಸ್ವಾಗತ! ನಾನು ಕರ್ನಾಟಕದ ಜನಗಣತಿ 2011 ಡೇಟಾಗೆ ನಿಮ್ಮ AI-ಆಧಾರಿತ ಮಾರ್ಗದರ್ಶಿ.

## ನಾನು ಸಹಾಯ ಮಾಡಬಹುದು:

📊 **ಜನಸಂಖ್ಯಾ ಡೇಟಾ** — ಜಿಲ್ಲೆ ಮತ್ತು ರಾಜ್ಯ ಜನಸಂಖ್ಯಾಶಾಸ್ತ್ರ  
📚 **ಸಾಕ್ಷರತೆ ಮತ್ತು ಶಿಕ್ಷಣ** — ಸಾಕ್ಷರತಾ ದರಗಳು  
⚖️ **ಲಿಂಗ ಅಂಕಿಅಂಶಗಳು** — ಲಿಂಗಾನುಪಾತ  
👥 **ಸಾಮಾಜಿಕ ಗುಂಪುಗಳು** — ಪರಿಶಿಷ್ಟ ಜಾತಿ/ಪಂಗಡ ಜನಸಂಖ್ಯೆ  
💼 **ಕಾರ್ಯಪಡೆ** — ಕಾರ್ಮಿಕರು, ರೈತರು  
🏘️ **ಗ್ರಾಮೀಣ vs ನಗರ** — ಪ್ರದೇಶ ತುಲನೆ

---
*ಡೇಟಾ ಮೂಲ: ಭಾರತದ ಜನಗಣತಿ 2011*`,

    // Quick actions
    quickActions: {
        title: '🚀 ತ್ವರಿತ ಪ್ರಶ್ನೆಗಳು',
        resources: '📚 ಅಧಿಕೃತ ಸಂಪನ್ಮೂಲಗಳು',
        queries: [
            { label: 'ರಾಜ್ಯ ಜನಸಂಖ್ಯೆ', query: 'ಕರ್ನಾಟಕದ ಒಟ್ಟು ಜನಸಂಖ್ಯೆ ಎಷ್ಟು?' },
            { label: 'ಅತ್ಯಧಿಕ ಸಾಕ್ಷರತೆ', query: 'ಯಾವ ಜಿಲ್ಲೆಯಲ್ಲಿ ಅತಿ ಹೆಚ್ಚು ಸಾಕ್ಷರತಾ ದರ ಇದೆ?' },
            { label: 'ಜಿಲ್ಲೆಗಳ ಹೋಲಿಕೆ', query: 'ಬೆಂಗಳೂರು ಮತ್ತು ಮೈಸೂರು ಹೋಲಿಸಿ' },
            { label: 'ಗ್ರಾಮೀಣ vs ನಗರ', query: 'ಕರ್ನಾಟಕದಲ್ಲಿ ಗ್ರಾಮೀಣ ಮತ್ತು ನಗರ ಜನಸಂಖ್ಯೆ ತೋರಿಸಿ' }
        ]
    },

    // Response templates
    responses: {
        notFound: `## ❓ ಡೇಟಾ ಕಂಡುಬಂದಿಲ್ಲ

ನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ ಹೊಂದಿಕೆಯಾಗುವ ಜನಗಣತಿ ಡೇಟಾ ಸಿಗಲಿಲ್ಲ.

**ಕೇಳಲು ಪ್ರಯತ್ನಿಸಿ:**
- ನಿರ್ದಿಷ್ಟ ಜಿಲ್ಲೆ: "ಬೆಂಗಳೂರಿನ ಜನಸಂಖ್ಯೆ"
- ಹೋಲಿಕೆ: "ಧಾರವಾಡ ಮತ್ತು ಬೆಳಗಾವಿ ಹೋಲಿಸಿ"
- ರ್ಯಾಂಕಿಂಗ್: "ಯಾವ ಜಿಲ್ಲೆಯಲ್ಲಿ ಅತಿ ಹೆಚ್ಚು ಸಾಕ್ಷರತೆ?"`,

        geminiUnavailable: '\n\n*⚠️ ಜೆಮಿನಿ ಲಭ್ಯವಿಲ್ಲ, ಸ್ಥಳೀಯ ಪ್ರತಿಕ್ರಿಯೆ ಬಳಸಲಾಗುತ್ತಿದೆ.*',
        error: 'ಕ್ಷಮಿಸಿ, ನಿಮ್ಮ ವಿನಂತಿಯನ್ನು ಪ್ರಕ್ರಿಯೆಗೊಳಿಸುವಲ್ಲಿ ದೋಷ ಉಂಟಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
    },

    // Metric labels
    metrics: {
        population: 'ಒಟ್ಟು ಜನಸಂಖ್ಯೆ',
        male_population: 'ಪುರುಷ ಜನಸಂಖ್ಯೆ',
        female_population: 'ಮಹಿಳಾ ಜನಸಂಖ್ಯೆ',
        literacy_rate: 'ಸಾಕ್ಷರತಾ ದರ',
        sex_ratio: 'ಲಿಂಗಾನುಪಾತ',
        households: 'ಮನೆಗಳು',
        sc_population: 'ಪರಿಶಿಷ್ಟ ಜಾತಿ ಜನಸಂಖ್ಯೆ',
        st_population: 'ಪರಿಶಿಷ್ಟ ಪಂಗಡ ಜನಸಂಖ್ಯೆ',
        total_workers: 'ಒಟ್ಟು ಕಾರ್ಮಿಕರು',
        cultivators: 'ರೈತರು',
        agricultural_labourers: 'ಕೃಷಿ ಕಾರ್ಮಿಕರು',
        non_workers: 'ಅಕಾರ್ಮಿಕರು',
        literates: 'ಸಾಕ್ಷರರು',
        population_0_6: 'ಮಕ್ಕಳ ಜನಸಂಖ್ಯೆ (0-6 ವರ್ಷ)'
    },

    // Section headers
    sections: {
        populationOverview: '### 👥 ಜನಸಂಖ್ಯೆ ಅವಲೋಕನ',
        literacyEducation: '### 📚 ಸಾಕ್ಷರತೆ ಮತ್ತು ಶಿಕ್ಷಣ',
        genderStats: '### ⚖️ ಲಿಂಗ ಅಂಕಿಅಂಶಗಳು',
        socialGroups: '### 👨‍👩‍👧‍👦 ಸಾಮಾಜಿಕ ಗುಂಪುಗಳು',
        workforce: '### 💼 ಕಾರ್ಯಪಡೆ',
        comparison: '## 📊 ಜಿಲ್ಲೆ ಹೋಲಿಕೆ',
        highest: '## 🏆 ಅತ್ಯಧಿಕ',
        lowest: '## 📉 ಕನಿಷ್ಠ',
        ruralUrban: '## 🏘️ ಗ್ರಾಮೀಣ vs ನಗರ'
    },

    // District/State labels
    labels: {
        district: '📍 ಜಿಲ್ಲೆ',
        state: '🏛️ ರಾಜ್ಯ',
        rural: 'ಗ್ರಾಮೀಣ',
        urban: 'ನಗರ',
        total: 'ಒಟ್ಟು',
        census2011: 'ಜನಗಣತಿ 2011',
        rank: 'ಶ್ರೇಣಿ',
        metric: 'ಮಾಪನ',
        value: 'ಮೌಲ್ಯ',
        aboveAverage: 'ರಾಜ್ಯ ಸರಾಸರಿಗಿಂತ ಮೇಲೆ',
        belowAverage: 'ರಾಜ್ಯ ಸರಾಸರಿಗಿಂತ ಕೆಳಗೆ',
        femalesPer1000: 'ಪ್ರತಿ 1000 ಪುರುಷರಿಗೆ ಮಹಿಳೆಯರು',
        top5: 'ಅಗ್ರ 5 ಜಿಲ್ಲೆಗಳು',
        bottom5: 'ಕೊನೆಯ 5 ಜಿಲ್ಲೆಗಳು'
    },

    // Insights
    insights: {
        insight: '💡 ಒಳನೋಟ',
        urbanization: 'ನಗರೀಕರಣ',
        higherLiteracy: 'ಹೆಚ್ಚಿನ ಸಾಕ್ಷರತೆ',
        lowerLiteracy: 'ಕಡಿಮೆ ಸಾಕ್ಷರತೆ',
        average: 'ಸರಾಸರಿ',
        highest: 'ಅತ್ಯಧಿಕ',
        lowest: 'ಕನಿಷ್ಠ'
    }
};

export default kannadaTranslations;
