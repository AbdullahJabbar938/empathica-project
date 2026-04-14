// src/services/aiService.js
const axios = require('axios');

// Add at the top
let aiService;

if (process.env.AI_SERVICE_MOCK === 'true') {
  aiService = require('./mockAiService');
} else {
  aiService = {
    analyzeEmotion: async (text) => {
      try {
        const response = await axios.post(
          `${process.env.AI_SERVICE_URL}/analyze/emotion`,
          { text },
          { headers: { 'X-API-Key': process.env.AI_API_KEY } }
        );
        return response.data;
      } catch (error) {
        console.error('AI Service error:', error.message);
        throw new Error('AI analysis failed');
      }
    },
    
    generateInsights: async (reflections) => {
      try {
        const response = await axios.post(
          `${process.env.AI_SERVICE_URL}/generate/insights`,
          { reflections },
          { headers: { 'X-API-Key': process.env.AI_API_KEY } }
        );
        return response.data;
      } catch (error) {
        console.error('AI Service error:', error.message);
        throw new Error('Insights generation failed');
      }
    }
  };
}

module.exports = aiService;