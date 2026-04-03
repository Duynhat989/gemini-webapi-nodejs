import { AxiosInstance } from 'axios';
import { DeepResearchPlan } from '../types';

export class ResearchMixin {
  async startDeepResearch(
    session: AxiosInstance,
    query: string,
    accessToken: string
  ): Promise<DeepResearchPlan> {
    try {
      const response = await session.post('https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/StartDeepResearch', {
        query,
        accessToken,
      });

      return this.parseDeepResearchPlan(response.data);
    } catch (error) {
      const err = error as Error;
      throw new Error(`Failed to start deep research: ${err.message}`);
    }
  }

  async getDeepResearchResults(
    session: AxiosInstance,
    researchId: string
  ): Promise<any> {
    try {
      const response = await session.post('https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/GetDeepResearchResults', {
        researchId,
      });

      return response.data;
    } catch (error) {
      const err = error as Error;
      throw new Error(`Failed to get deep research results: ${err.message}`);
    }
  }

  private parseDeepResearchPlan(data: any): DeepResearchPlan {
    // Simplified parsing
    return {
      query: data.query || '',
      steps: data.steps || [],
      sources: data.sources || [],
    };
  }
}