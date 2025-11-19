import React, { useState, useRef, useEffect } from 'react';
import { analyzeQuery } from '../services/api';
import ChartDisplay from './ChartDisplay';
import DataTable from './DataTable';
import LoadingSpinner from './LoadingSpinner';
import TypingIndicator from './TypingIndicator';

const ChatInterface = () => {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  useEffect(() => {
    // Auto-focus input on mount
    inputRef.current?.focus();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!inputValue.trim() || loading) return;

    const userMessage = {
      type: 'user',
      content: inputValue,
      timestamp: new Date().toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setLoading(true);

    // Simulate network delay for better UX
    await new Promise(resolve => setTimeout(resolve, 800));

    const result = await analyzeQuery(userMessage.content);

    setLoading(false);

    if (result.success) {
      const botMessage = {
        type: 'bot',
        content: result.data.summary,
        chartData: result.data.chartData,
        tableData: result.data.tableData,
        chartType: result.data.chartType,
        area: result.data.area,
        areas: result.data.areas,
        timestamp: new Date().toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
      };
      setMessages(prev => [...prev, botMessage]);
    } else {
      const errorMessage = {
        type: 'bot',
        content: `⚠️ ${result.error}`,
        timestamp: new Date().toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
        isError: true,
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  const handleQuickQuery = (query) => {
    setInputValue(query);
    inputRef.current?.focus();
  };

  const sampleQueries = [
    "Analyze Wakad",
    "Compare Ambegaon Budruk and Aundh demand trends",
    "Show price growth for Akurdi over the last 3 years"
  ];

  return (
    <div className="chat-interface">
      {/* Header */}
      <div className="chat-header">
        <h3>
          <i className="bi bi-house-fill me-2"></i>
          Real Estate Analysis Chatbot
        </h3>
        <p className="mb-0">Powered by Groq AI • Lightning-fast insights</p>
      </div>

      {/* Messages Area */}
      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="welcome-state">
            <div className="welcome-icon">
              <i className="bi bi-chat-dots-fill"></i>
            </div>
            <h4>Start analyzing real estate data</h4>
            <p className="text-muted">Ask questions about localities, price trends, or demand patterns</p>
            <div className="sample-queries">
              {sampleQueries.map((query, idx) => (
                <button
                  key={idx}
                  className="sample-query-btn"
                  onClick={() => handleQuickQuery(query)}
                >
                  <i className="bi bi-lightning-fill me-2"></i>
                  {query}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div key={idx} className={`message ${msg.type}`}>
            <div className="message-wrapper">
              <div className="message-avatar">
                {msg.type === 'user' ? (
                  <i className="bi bi-person-fill"></i>
                ) : (
                  <i className="bi bi-robot"></i>
                )}
              </div>
              
              <div className="message-content-wrapper">
                <div className={`message-bubble ${msg.isError ? 'error' : ''}`}>
                  <div className="message-header">
                    <span>{msg.type === 'user' ? 'You' : 'AI Assistant'}</span>
                    <span className="message-timestamp">{msg.timestamp}</span>
                  </div>
                  <div className="message-text">
                    {msg.content}
                  </div>
                </div>

                {/* Display chart and table for bot responses */}
                {msg.type === 'bot' && msg.chartData && (
                  <ChartDisplay 
                    chartData={msg.chartData} 
                    chartType={msg.chartType}
                    areas={msg.areas}
                  />
                )}

                {msg.type === 'bot' && msg.tableData && (
                  <DataTable 
                    tableData={msg.tableData} 
                    area={msg.area} 
                  />
                )}
              </div>
            </div>
          </div>
        ))}

        {loading && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="chat-input">
        <form onSubmit={handleSubmit} className="input-form">
          <input
            ref={inputRef}
            type="text"
            className="input-field"
            placeholder="Ask about any locality... (e.g., Analyze Wakad)"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={loading}
            maxLength={200}
          />
          <button 
            type="submit" 
            className="send-btn"
            disabled={loading || !inputValue.trim()}
            aria-label="Send message"
          >
            <i className="bi bi-send-fill"></i>
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;
