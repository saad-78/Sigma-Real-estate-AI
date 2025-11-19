import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds for LLM processing
});

// Analyze real estate query
export const analyzeQuery = async (query) => {
  try {
    const response = await apiClient.post('/api/analyze/', { query });
    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data?.error || error.message || 'Network error occurred',
    };
  }
};

export default apiClient;
