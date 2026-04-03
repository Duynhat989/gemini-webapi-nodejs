const { GeminiClient } = require('./src');

async function example() {
  // Replace with your actual cookies
  const SECURE_1PSID = "YOUR_SECURE_1PSID_COOKIE_HERE";
  const SECURE_1PSIDTS = "YOUR_SECURE_1PSIDTS_COOKIE_HERE";

  // Initialize client
  const client = new GeminiClient(SECURE_1PSID, SECURE_1PSIDTS);
  await client.init({ verbose: true });

  try {
    // Example 1: Simple text generation
    console.log("=== Example 1: Text Generation ===");
    const response1 = await client.generateContent("Hello! Can you tell me about TypeScript?");
    console.log("Response:", response1.text);
    console.log();

    // Example 2: Generate content with image
    console.log("=== Example 2: Image Analysis ===");
    const response2 = await client.generateContent(
      "What's in this image? Please describe it in detail.",
      {
        files: ["./example-image.jpg"] // Replace with actual image path
      }
    );
    console.log("Image Analysis:", response2.text);
    console.log();

    // Example 3: Chat session
    console.log("=== Example 3: Chat Session ===");
    const chat = client.startChat();

    const response3 = await chat.sendMessage("What are the benefits of Node.js?");
    console.log("Chat Response 1:", response3.text);

    const response4 = await chat.sendMessage("Can you compare it with Python?");
    console.log("Chat Response 2:", response4.text);

  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await client.close();
  }
}

// Run example
example().catch(console.error);