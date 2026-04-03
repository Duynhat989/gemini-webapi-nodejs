const { AxiosInstance } = require('axios');
const { DeepResearchPlan } = require('../types');

class ResearchMixin {
  async startDeepResearch(session, query, accessToken) {
    try {
      const response = await session.post('https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/StartDeepResearch', {
        query,
        accessToken,
      });

      return this.parseDeepResearchPlan(response.data);
    } catch (error) {
      throw new Error(`Failed to start deep research: ${error.message}`);
    }
  }

  async getDeepResearchResults(session, researchId) {
    try {
      const response = await session.post('https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/GetDeepResearchResults', {
        researchId,
      });

      return response.data;
    } catch (error) {

      throw new Error(`Failed to get deep research results: ${error.message}`);
    }
  }

  parseDeepResearchPlan(data) {
    // Simplified parsing
    return {
      query: data.query || '',
      steps: data.steps || [],
      sources: data.sources || [],
    };
  }
}

module.exports = {
  ResearchMixin,
};