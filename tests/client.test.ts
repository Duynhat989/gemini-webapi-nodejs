import { GeminiClient } from '../src';

describe('GeminiClient', () => {
  let client: GeminiClient;

  beforeEach(() => {
    // Mock cookies - replace with real ones for actual testing
    client = new GeminiClient(
      'mock_secure_1psid',
      'mock_secure_1psidts'
    );
  });

  afterEach(async () => {
    await client.close();
  });

  test('should initialize client', async () => {
    // This test would require real cookies and network access
    // For now, just test the structure
    expect(client).toBeInstanceOf(GeminiClient);
  });

  test('should handle empty prompt error', async () => {
    // This would test error handling
    expect(async () => {
      await client.generateContent('');
    }).rejects.toThrow();
  });
});