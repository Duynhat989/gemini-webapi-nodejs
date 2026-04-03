class GemMixin {
  constructor() {
    this._gems = new Map();
  }

  async listGems(session) {
    try {
      // Fetch available gems from Gemini
      const response = await session.get('https://gemini.google.com/gems');

      // Parse gems from response
      const gems = this.parseGems(response.data);
      gems.forEach(gem => this._gems.set(gem.id, gem));

      return Array.from(this._gems.values());
    } catch (error) {
      throw new Error(`Failed to list gems: ${error.message}`);
    }
  }

  async createGem(session, name, description, systemPrompt) {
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
      throw new Error(`Failed to create gem: ${error.message}`);
    }
  }

  async updateGem(session, gemId, updates) {
    try {
      const response = await session.post('https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/UpdateGem', {
        gemId,
        ...updates,
      });

      const gem = this.parseGemResponse(response.data);
      this._gems.set(gem.id, gem);

      return gem;
    } catch (error) {
      throw new Error(`Failed to update gem: ${error.message}`);
    }
  }

  async deleteGem(session, gemId) {
    try {
      await session.post('https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/DeleteGem', {
        gemId,
      });

      this._gems.delete(gemId);
    } catch (error) {
      throw new Error(`Failed to delete gem: ${error.message}`);
    }
  }

  parseGems(html) {
    const gems = [];
    // Simplified parsing - actual implementation would extract from HTML/JSON
    return gems;
  }

  parseGemResponse(data) {
    // Simplified parsing
    return {
      id: data.id || '',
      name: data.name || '',
      description: data.description,
    };
  }
}

module.exports = {
  GemMixin,
};