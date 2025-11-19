import React from 'react';

const TypingIndicator = () => {
  return (
    <div className="message bot">
      <div className="message-wrapper">
        <div className="message-avatar">
          <i className="bi bi-robot"></i>
        </div>
        <div className="typing-indicator">
          <span className="text-muted me-2">AI is thinking</span>
          <div className="typing-dots">
            <div className="typing-dot"></div>
            <div className="typing-dot"></div>
            <div className="typing-dot"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;
