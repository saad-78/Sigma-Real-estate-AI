import React from 'react';

const LoadingSpinner = () => {
  return (
    <div className="loading-container">
      <div className="spinner"></div>
      <span className="loading-text">Analyzing data with AI...</span>
    </div>
  );
};

export default LoadingSpinner;
