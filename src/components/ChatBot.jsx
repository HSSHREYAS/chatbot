import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, Bot, User, Settings, Sparkles, Database, X, AlertTriangle, Info, Globe } from 'lucide-react';
import { marked } from 'marked';
import './ChatBot.css';

// Import utilities
import { initializeSearch, searchCensusData, generateFacts } from '../utils/search';
import { parseQuery, generateTemplateResponse } from '../utils/nlp';
import { callGeminiAPI, checkAPIHealth } from '../utils/api';
import { kannadaTranslations } from '../utils/translations';

// Import components
import QuickActions from './QuickActions';

// Import census data (converted from XLS)
import censusData from '../data/karnataka_census_2011.json';

const ChatBot = () => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showSettings, setShowSettings] = useState(false);
    const [geminiEnabled, setGeminiEnabled] = useState(false);
    const [geminiConsent, setGeminiConsent] = useState(false);
    const [apiAvailable, setApiAvailable] = useState(false);
    const [showConsentModal, setShowConsentModal] = useState(false);
    const [showQuickActions, setShowQuickActions] = useState(true);
    const [language, setLanguage] = useState('en'); // 'en' or 'kn'
    const messagesEndRef = useRef(null);

    const isKannada = language === 'kn';

    // Welcome messages
    const welcomeEN = `# 🏛️ Karnataka Census 2011 Assistant

Welcome! I'm your AI-powered guide to Karnataka's Census 2011 data.

## What I Can Help With:

📊 **Population Data** — District & state demographics  
📚 **Literacy & Education** — Literacy rates, literates count  
⚖️ **Gender Statistics** — Sex ratio, male/female populations  
👥 **Social Groups** — SC/ST population data  
💼 **Workforce** — Workers, cultivators, labourers  
🏘️ **Rural vs Urban** — Compare area types

## Quick Start:
Use the buttons below or type your question!

---
*Data Source: Census of India 2011 • [karnataka.census.gov.in](https://karnataka.census.gov.in)*`;

    const welcomeKN = kannadaTranslations.welcome;

    // Initialize search on mount
    useEffect(() => {
        initializeSearch(censusData);
        checkAPIHealth().then(setApiAvailable);

        // Add welcome message
        setMessages([{
            id: Date.now(),
            type: 'bot',
            content: welcomeEN,
            timestamp: new Date(),
            source: 'local'
        }]);
    }, []);

    // Update welcome message when language changes
    useEffect(() => {
        if (messages.length === 1 && messages[0].type === 'bot') {
            setMessages([{
                ...messages[0],
                content: isKannada ? welcomeKN : welcomeEN
            }]);
        }
    }, [language]);

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Hide quick actions after first query
    useEffect(() => {
        if (messages.length > 2) {
            setShowQuickActions(false);
        }
    }, [messages]);

    const handleGeminiToggle = () => {
        if (!geminiEnabled && !geminiConsent) {
            setShowConsentModal(true);
        } else {
            setGeminiEnabled(!geminiEnabled);
        }
    };

    const handleConsentAccept = () => {
        setGeminiConsent(true);
        setGeminiEnabled(true);
        setShowConsentModal(false);
    };

    const handleLanguageToggle = () => {
        setLanguage(prev => prev === 'en' ? 'kn' : 'en');
    };

    const handleQuickQuery = (query) => {
        setInput(query);
        setTimeout(() => {
            document.querySelector('.send-button')?.click();
        }, 100);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage = {
            id: Date.now(),
            type: 'user',
            content: input,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        const queryText = input;
        setInput('');
        setIsLoading(true);

        try {
            const parsedQuery = parseQuery(queryText);
            const searchResults = searchCensusData(queryText, 10, parsedQuery.places);

            let response;
            let source = 'local';

            if (geminiEnabled && geminiConsent && apiAvailable) {
                try {
                    const facts = generateFacts(searchResults);
                    // Pass language to Gemini API
                    const geminiResult = await callGeminiAPI(queryText, facts, language);
                    response = geminiResult.response;
                    source = 'gemini';
                } catch (error) {
                    console.error('Gemini error, falling back to local:', error);
                    response = generateTemplateResponse(parsedQuery, searchResults, censusData, language);
                    response += isKannada
                        ? '\n\n*⚠️ ಜೆಮಿನಿ ಲಭ್ಯವಿಲ್ಲ, ಸ್ಥಳೀಯ ಪ್ರತಿಕ್ರಿಯೆ ಬಳಸಲಾಗುತ್ತಿದೆ.*'
                        : '\n\n*⚠️ Gemini unavailable, using local response.*';
                }
            } else {
                response = generateTemplateResponse(parsedQuery, searchResults, censusData, language);
            }

            const botMessage = {
                id: Date.now() + 1,
                type: 'bot',
                content: response,
                timestamp: new Date(),
                source,
                entities: parsedQuery
            };

            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            console.error('Error processing message:', error);
            const errorMessage = {
                id: Date.now() + 1,
                type: 'bot',
                content: isKannada
                    ? "ಕ್ಷಮಿಸಿ, ನಿಮ್ಮ ವಿನಂತಿಯನ್ನು ಪ್ರಕ್ರಿಯೆಗೊಳಿಸುವಲ್ಲಿ ದೋಷ ಉಂಟಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
                    : "Sorry, I encountered an error processing your request. Please try again.",
                timestamp: new Date(),
                source: 'error'
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const renderMessage = (message) => {
        const html = marked(message.content);

        return (
            <div key={message.id} className={`message ${message.type}`}>
                <div className="message-avatar">
                    {message.type === 'user' ? <User size={20} /> : <Bot size={20} />}
                </div>
                <div className="message-content">
                    <div className="message-text" dangerouslySetInnerHTML={{ __html: html }} />
                    <div className="message-meta">
                        <span className="message-time">
                            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {message.source && (
                            <span className={`message-source ${message.source}`}>
                                {message.source === 'gemini' && <Sparkles size={12} />}
                                {message.source === 'local' && <Database size={12} />}
                                {message.source}
                            </span>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="chatbot-container">
            {/* Header */}
            <header className="chatbot-header">
                <div className="header-logo">
                    <MessageSquare size={28} />
                    <div>
                        <h1>{isKannada ? 'ಕರ್ನಾಟಕ ಜನಗಣತಿ 2011' : 'Karnataka Census 2011'}</h1>
                        <p>{isKannada ? 'ಅಧಿಕೃತ ಜನಗಣತಿ ಡೇಟಾ ಎಕ್ಸ್‌ಪ್ಲೋರರ್' : 'Official Census Data Explorer'}</p>
                    </div>
                </div>
                <div className="header-actions">
                    {/* Language Toggle */}
                    <button
                        className={`language-toggle ${isKannada ? 'kannada' : 'english'}`}
                        onClick={handleLanguageToggle}
                        title="Switch Language"
                    >
                        <Globe size={18} />
                        <span>{isKannada ? 'ಕನ್ನಡ' : 'EN'}</span>
                    </button>
                    <button
                        className="settings-button"
                        onClick={() => setShowSettings(!showSettings)}
                    >
                        <Settings size={24} />
                    </button>
                </div>
            </header>

            {/* Settings Panel */}
            {showSettings && (
                <div className="settings-panel">
                    <div className="settings-header">
                        <h3>{isKannada ? 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು' : 'Settings'}</h3>
                        <button onClick={() => setShowSettings(false)}>
                            <X size={20} />
                        </button>
                    </div>
                    <div className="settings-content">
                        <div className="setting-item">
                            <div className="setting-info">
                                <Sparkles size={20} />
                                <div>
                                    <h4>{isKannada ? 'ಜೆಮಿನಿ AI ಸಕ್ರಿಯಗೊಳಿಸಿ' : 'Enable Gemini AI'}</h4>
                                    <p>{isKannada ? 'ಉತ್ತಮ ಪ್ರತಿಕ್ರಿಯೆಗಳಿಗಾಗಿ Google Gemini 2.5 ಬಳಸಿ' : 'Use Google Gemini 2.5 for enhanced responses'}</p>
                                </div>
                            </div>
                            <label className="toggle-switch">
                                <input
                                    type="checkbox"
                                    checked={geminiEnabled}
                                    onChange={handleGeminiToggle}
                                    disabled={!apiAvailable}
                                />
                                <span className="toggle-slider"></span>
                            </label>
                        </div>
                        {!apiAvailable && (
                            <div className="setting-warning">
                                <AlertTriangle size={16} />
                                <span>{isKannada ? 'ಬ್ಯಾಕೆಂಡ್ ಸರ್ವರ್ ಲಭ್ಯವಿಲ್ಲ. ಆಫ್‌ಲೈನ್ ಮೋಡ್‌ನಲ್ಲಿ ಚಾಲನೆಯಲ್ಲಿದೆ.' : 'Backend server not available. Running in offline mode.'}</span>
                            </div>
                        )}
                        <div className="setting-item info">
                            <Info size={20} />
                            <p>
                                <strong>{isKannada ? 'ಡೇಟಾ ವ್ಯಾಪ್ತಿ:' : 'Data Coverage:'}</strong> {isKannada ? '30 ಜಿಲ್ಲೆಗಳು, ಒಟ್ಟು/ಗ್ರಾಮೀಣ/ನಗರ ವಿಭಜನೆ, ಜನಸಂಖ್ಯೆ, ಸಾಕ್ಷರತೆ, ಪ.ಜಾ/ಪ.ಪಂ, ಕಾರ್ಮಿಕರ ಡೇಟಾ - ಜನಗಣತಿ 2011' : '30 districts, Total/Rural/Urban breakdowns, Population, Literacy, SC/ST, Workers data from Census 2011.'}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Consent Modal */}
            {showConsentModal && (
                <div className="modal-overlay">
                    <div className="consent-modal">
                        <div className="modal-header">
                            <Sparkles size={24} />
                            <h2>{isKannada ? 'ಜೆಮಿನಿ AI ಸಕ್ರಿಯಗೊಳಿಸಿ' : 'Enable Gemini AI'}</h2>
                        </div>
                        <div className="modal-content">
                            <p>
                                {isKannada
                                    ? 'ಜೆಮಿನಿ AI ಅನ್ನು ಸಕ್ರಿಯಗೊಳಿಸುವುದರಿಂದ ನಿಮ್ಮ ಪ್ರಶ್ನೆಗಳನ್ನು Google ಸರ್ವರ್‌ಗಳಿಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ.'
                                    : 'Enabling Gemini AI will send your queries and relevant census data to Google\'s servers for intelligent processing.'}
                            </p>
                            <ul>
                                <li>{isKannada ? 'ನಿಮ್ಮ ಪ್ರಶ್ನೆಗಳನ್ನು Google Gemini 2.5 API ಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ' : 'Your questions will be sent to Google Gemini 2.5 API'}</li>
                                <li>{isKannada ? 'ಕೇವಲ ಅಗ್ರ 5 ಸಂಬಂಧಿತ ಅಂಶಗಳನ್ನು ಮಾತ್ರ ಹಂಚಿಕೊಳ್ಳಲಾಗುತ್ತದೆ' : 'Only top 5 relevant facts are shared (not the entire dataset)'}</li>
                                <li>{isKannada ? 'AI-ರಚಿತ ಒಳನೋಟಗಳೊಂದಿಗೆ ಪ್ರತಿಕ್ರಿಯೆಗಳು ಸೇರಿವೆ' : 'Responses include AI-generated insights and comparisons'}</li>
                            </ul>
                            <p className="warning">
                                <AlertTriangle size={16} />
                                {isKannada ? 'ಸಕ್ರಿಯಗೊಳಿಸುವ ಮೂಲಕ, ಬಾಹ್ಯ ಡೇಟಾ ಪ್ರಕ್ರಿಯೆಗೆ ನೀವು ಒಪ್ಪಿಗೆ ನೀಡುತ್ತೀರಿ.' : 'By enabling, you consent to external data processing.'}
                            </p>
                        </div>
                        <div className="modal-actions">
                            <button className="btn-secondary" onClick={() => setShowConsentModal(false)}>
                                {isKannada ? 'ಆಫ್‌ಲೈನ್ ಇರಿ' : 'Stay Offline'}
                            </button>
                            <button className="btn-primary" onClick={handleConsentAccept}>
                                {isKannada ? 'ಜೆಮಿನಿ ಸಕ್ರಿಯಗೊಳಿಸಿ' : 'Enable Gemini'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Messages Container */}
            <div className="messages-container">
                {messages.map(renderMessage)}

                {showQuickActions && messages.length === 1 && (
                    <QuickActions onQueryClick={handleQuickQuery} language={language} />
                )}

                {isLoading && (
                    <div className="message bot loading">
                        <div className="message-avatar">
                            <Bot size={20} />
                        </div>
                        <div className="message-content">
                            <div className="typing-indicator">
                                <span></span>
                                <span></span>
                                <span></span>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <form className="input-form" onSubmit={handleSubmit}>
                <div className="input-wrapper">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={isKannada ? 'ಕರ್ನಾಟಕ ಜನಗಣತಿ 2011 ಬಗ್ಗೆ ಕೇಳಿ...' : 'Ask about Karnataka Census 2011...'}
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || isLoading}
                        className="send-button"
                    >
                        <Send size={20} />
                    </button>
                </div>
                <div className="input-status">
                    <span className={`status-indicator ${geminiEnabled ? 'gemini' : 'local'}`}>
                        {geminiEnabled ? (
                            <>
                                <Sparkles size={14} />
                                {isKannada ? 'ಜೆಮಿನಿ 2.5 ಸಕ್ರಿಯ' : 'Gemini 2.5 Active'}
                            </>
                        ) : (
                            <>
                                <Database size={14} />
                                {isKannada ? 'ಆಫ್‌ಲೈನ್ ಮೋಡ್' : 'Offline Mode'}
                            </>
                        )}
                    </span>
                </div>
            </form>
        </div>
    );
};

export default ChatBot;
