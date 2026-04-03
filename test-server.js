#!/usr/bin/env node

/**
 * Simple test script for Gemini API Server
 * Run this after starting the server to test basic functionality
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testServer() {
  console.log('🧪 Testing Gemini API Server...\n');

  try {
    // Test health check
    console.log('1. Testing health check...');
    const health = await axios.get(`${BASE_URL}/health`);
    console.log('✅ Health:', health.data);
    console.log();

    // Test initialization (you need to set real cookies)
    console.log('2. Testing client initialization...');
    console.log('⚠️  Note: This will fail without real cookies');
    console.log('   Set GEMINI_SECURE_1PSID and GEMINI_SECURE_1PSIDTS in .env');
    console.log();

    // Test generate endpoint (will fail without init)
    console.log('3. Testing generate endpoint...');
    try {
      const response = await axios.post(`${BASE_URL}/generate`, {
        prompt: 'Hello from test script!'
      });
      console.log('✅ Generate response:', response.data);
    } catch (error) {
      console.log('❌ Generate failed (expected without cookies):', error.response?.data?.error);
    }
    console.log();

    // Test chat endpoints
    console.log('4. Testing chat endpoints...');
    try {
      const chatResponse = await axios.post(`${BASE_URL}/chat/start`);
      console.log('❌ Chat start should fail without init:', chatResponse.data);
    } catch (error) {
      console.log('✅ Chat start failed as expected:', error.response?.data?.error);
    }

    // Test list chats
    console.log('5. Testing list chats...');
    const chats = await axios.get(`${BASE_URL}/chats`);
    console.log('✅ Active chats:', chats.data);

    console.log('\n🎉 Server test completed!');
    console.log('\n📝 To use the API:');
    console.log('1. Copy .env.example to .env');
    console.log('2. Add your real Gemini cookies');
    console.log('3. Restart the server');
    console.log('4. Run this test again');

  } catch (error) {
    console.error('❌ Server test failed:', error.message);
    console.log('\n🔍 Make sure the server is running:');
    console.log('   npm run server:dev');
  }
}

testServer();