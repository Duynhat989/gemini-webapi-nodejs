const { GeminiClient } = require('./src');

async function demo() {
  console.log('🚀 Gemini WebAPI Node.js Demo');
  console.log('================================');

  // Note: This demo requires real cookies to work
  // Replace with your actual cookies from gemini.google.com

  const client = new GeminiClient(
    'YOUR_SECURE_1PSID_COOKIE',
    'YOUR_SECURE_1PSIDTS_COOKIE'
  );

  try {
    console.log('📡 Initializing client...');
    await client.init({ verbose: true });

    console.log('✅ Client initialized successfully!');
    console.log();

    // Demo text generation
    console.log('💬 Testing text generation...');
    const response = await client.generateContent(
      'Hello! Can you tell me what Node.js is in one sentence?'
    );

    console.log('🤖 Response:', response.text);
    console.log();

    // Demo chat
    console.log('💬 Testing chat session...');
    const chat = client.startChat();

    const chatResponse = await chat.sendMessage(
      'What are the main differences between JavaScript and TypeScript?'
    );

    console.log('🤖 Chat Response:', chatResponse.text);

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log();
    console.log('💡 To run this demo:');
    console.log('1. Go to https://gemini.google.com');
    console.log('2. Log in with your Google account');
    console.log('3. Press F12 → Network tab → Refresh page');
    console.log('4. Copy __Secure-1PSID and __Secure-1PSIDTS cookies');
    console.log('5. Replace the cookie values in this file');
  } finally {
    await client.close();
    console.log('🔚 Demo completed');
  }
}

// Uncomment to run demo
// demo().catch(console.error);

module.exports = { demo };