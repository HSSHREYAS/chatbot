import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, Bot, User, Settings, Sparkles, Database, X, AlertTriangle, Info } from 'lucide-react';
import { marked } from 'marked';
import './ChatBot.css';

// Import utilities
import { initializeSearch, searchCensusData, generateFacts } from '../utils/search';
import { parseQuery, generateTemplateResponse } from '../utils/nlp';
import { callGeminiAPI, checkAPIHealth } from '../utils/api';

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
    const messagesEndRef = useRef(null);

    // Initialize search on mount
    useEffect(() => {
        initializeSearch(censusData);
        checkAPIHealth().then(setApiAvailable);

        // Add welcome message
        setMessages([{
            id: Date.now(),
            type: 'bot',
            content: `# 🏛️ Karnataka Census 2011 Assistant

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
*Data Source: Census of India 2011 • [karnataka.census.gov.in](https://karnataka.census.gov.in)*`,
            timestamp: new Date(),
            source: 'local'
        }]);
    }, []);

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

    const handleQuickQuery = (query) => {
        setInput(query);
        // Trigger submit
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
            // Parse the query to extract entities
            const parsedQuery = parseQuery(queryText);

            // Search local data using extracted places for better matching
            const searchResults = searchCensusData(queryText, 10, parsedQuery.places);

            let response;
            let source = 'local';

            if (geminiEnabled && geminiConsent && apiAvailable) {
                // Use Gemini for enhanced response
                try {
                    const facts = generateFacts(searchResults);
                    const geminiResult = await callGeminiAPI(queryText, facts);
                    response = geminiResult.response;
                    source = 'gemini';
                } catch (error) {
                    console.error('Gemini error, falling back to local:', error);
                    response = generateTemplateResponse(parsedQuery, searchResults, censusData);
                    response += '\n\n*⚠️ Gemini unavailable, using local response.*';
                }
            } else {
                // Use local template-based response with full data context
                response = generateTemplateResponse(parsedQuery, searchResults, censusData);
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
                content: "Sorry, I encountered an error processing your request. Please try again.",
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
            <div
                key={message.id}
                className={`message ${message.type}`}
            >
                <div className="message-avatar">
                    {message.type === 'user' ? (
                        <User size={20} />
                    ) : (
                        <Bot size={20} />
                    )}
                </div>
                <div className="message-content">
                    <div
                        className="message-text"
                        dangerouslySetInnerHTML={{ __html: html }}
                    />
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
                        <h1>Karnataka Census 2011</h1>
                        <p>Official Census Data Explorer</p>
                    </div>
                </div>
                <button
                    className="settings-button"
                    onClick={() => setShowSettings(!showSettings)}
                >
                    <Settings size={24} />
                </button>
            </header>

            {/* Settings Panel */}
            {showSettings && (
                <div className="settings-panel">
                    <div className="settings-header">
                        <h3>Settings</h3>
                        <button onClick={() => setShowSettings(false)}>
                            <X size={20} />
                        </button>
                    </div>
                    <div className="settings-content">
                        <div className="setting-item">
                            <div className="setting-info">
                                <Sparkles size={20} />
                                <div>
                                    <h4>Enable Gemini AI</h4>
                                    <p>Use Google Gemini 2.5 for enhanced responses</p>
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
                                <span>Backend server not available. Running in offline mode.</span>
                            </div>
                        )}
                        {apiAvailable && geminiEnabled && (
                            <div className="setting-item info">
                                <Sparkles size={20} />
                                <p>
                                    <strong>Gemini Active:</strong> Using gemini-2.5-flash for intelligent responses with context.
                                </p>
                            </div>
                        )}
                        <div className="setting-item info">
                            <Info size={20} />
                            <p>
                                <strong>Data Coverage:</strong> 30 districts, Total/Rural/Urban breakdowns,
                                Population, Literacy, SC/ST, Workers data from Census 2011.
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
                            <h2>Enable Gemini AI</h2>
                        </div>
                        <div className="modal-content">
                            <p>
                                Enabling Gemini AI will send your queries and relevant census data
                                to Google's servers for intelligent processing.
                            </p>
                            <ul>
                                <li>Your questions will be sent to Google Gemini 2.5 API</li>
                                <li>Only top 5 relevant facts are shared (not the entire dataset)</li>
                                <li>Responses include AI-generated insights and comparisons</li>
                            </ul>
                            <p className="warning">
                                <AlertTriangle size={16} />
                                By enabling, you consent to external data processing.
                            </p>
                        </div>
                        <div className="modal-actions">
                            <button
                                className="btn-secondary"
                                onClick={() => setShowConsentModal(false)}
                            >
                                Stay Offline
                            </button>
                            <button
                                className="btn-primary"
                                onClick={handleConsentAccept}
                            >
                                Enable Gemini
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Messages Container */}
            <div className="messages-container">
                {messages.map(renderMessage)}

                {/* Quick Actions - shown after welcome message */}
                {showQuickActions && messages.length === 1 && (
                    <QuickActions onQueryClick={handleQuickQuery} />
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
                        placeholder="Ask about Karnataka Census 2011..."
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
                                Gemini 2.5 Active
                            </>
                        ) : (
                            <>
                                <Database size={14} />
                                Offline Mode
                            </>
                        )}
                    </span>
                </div>
            </form>
        </div>
    );
};

export default ChatBot;
