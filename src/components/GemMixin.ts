import { AxiosInstance } from 'axios';

export interface Gem {
  id: string;
  name: string;
  description?: string;
}

export class GemMixin {
  protected _gems: Map<string, Gem> = new Map();

  async listGems(session: AxiosInstance): Promise<Gem[]> {
    try {
      // Fetch available gems from Gemini
      const response = await session.get('https://gemini.google.com/gems');

      // Parse gems from response
      const gems = this.parseGems(response.data);
      gems.forEach(gem => this._gems.set(gem.id, gem));

      return Array.from(this._gems.values());
    } catch (error) {
      const err = error as Error;
      throw new Error(`Failed to list gems: ${err.message}`);
    }
  }

  async createGem(
    session: AxiosInstance,
    name: string,
    description: string,
    systemPrompt: string
  ): Promise<Gem> {
    try {
      const response = await session.post('https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/CreateGem', {
        name,
        description,
        systemPrompt,
      });

      const gem = this.parseGemResponse(response.data);
      this._gems.set(gem.id, gem);

      return gem;
    } catch (error) {
      const err = error as Error;
      throw new Error(`Failed to create gem: ${err.message}`);
    }
  }

  async updateGem(
    session: AxiosInstance,
    gemId: string,
    updates: Partial<Pick<Gem, 'name' | 'description'>>
  ): Promise<Gem> {
    try {
      const response = await session.post('https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/UpdateGem', {
        gemId,
        ...updates,
      });

      const gem = this.parseGemResponse(response.data);
      this._gems.set(gem.id, gem);

      return gem;
    } catch (error) {
      const err = error as Error;
      throw new Error(`Failed to update gem: ${err.message}`);
    }
  }

  async deleteGem(session: AxiosInstance, gemId: string): Promise<void> {
    try {
      await session.post('https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/DeleteGem', {
        gemId,
      });

      this._gems.delete(gemId);
    } catch (error) {
      const err = error as Error;
      throw new Error(`Failed to delete gem: ${err.message}`);
    }
  }

  private parseGems(html: string): Gem[] {
    const gems: Gem[] = [];
    // Simplified parsing - actual implementation would extract from HTML/JSON
    return gems;
  }

  private parseGemResponse(data: any): Gem {
    // Simplified parsing
    return {
      id: data.id || '',
      name: data.name || '',
      description: data.description,
    };
  }
}