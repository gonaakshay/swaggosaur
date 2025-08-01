// backend/test-openrouter.js
const axios = require('axios');

// Load environment variables
require('dotenv').config();

// OpenRouter API configuration
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_BASE_URL = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1';
const QWEN3_MODEL = process.env.QWEN3_MODEL || 'openai/gpt-3.5-turbo';

async function testOpenRouter() {
  console.log('🧪 Testing OpenRouter integration with Qwen3...');
  
  try {
    const response = await axios.post(`${OPENROUTER_BASE_URL}/chat/completions`, {
      model: QWEN3_MODEL,
      messages: [
        {
          role: 'system',
          content: 'You are an expert API testing engineer. Generate a simple test case for a GET /users endpoint.'
        },
        {
          role: 'user',
          content: 'Generate a test case for GET /users that returns a list of users.'
        }
      ],
      max_tokens: 500,
      temperature: 0.7,
      top_p: 0.9
    }, {
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Swagosaur API Testing Tool'
      },
      timeout: 30000
    });

    console.log('✅ OpenRouter API Response:');
    console.log('Status:', response.status);
    console.log('Model:', response.data.model);
    console.log('Usage:', response.data.usage);
    
    if (response.data && response.data.choices && response.data.choices[0]) {
      console.log('\n📝 Generated Test Case:');
      console.log(response.data.choices[0].message.content);
    } else {
      console.log('❌ Invalid response format');
    }

  } catch (error) {
    console.error('❌ OpenRouter API Error:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error('Message:', error.message);
    }
  }
}

testOpenRouter(); 