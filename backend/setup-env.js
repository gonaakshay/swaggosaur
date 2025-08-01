#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔧 Setting up environment variables for Swagosaur...\n');

// Check if .env file already exists
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  console.log('⚠️  .env file already exists. Backing up to .env.backup');
  fs.copyFileSync(envPath, path.join(__dirname, '.env.backup'));
}

// Create .env file with default configuration
const envContent = `# OpenRouter API Configuration
# Get your API key from: https://openrouter.ai/keys
OPENROUTER_API_KEY=your_openrouter_api_key_here
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
QWEN3_MODEL=openai/gpt-3.5-turbo

# Gemini API Configuration (fallback)
# Get your API key from: https://makersuite.google.com/app/apikey
GEMINI_API_KEY=your_gemini_api_key_here

# Server Configuration
PORT=5000
NODE_ENV=development
MOCK_PORT=5001

# Note: Replace the API keys above with your actual keys for full functionality.
# The system will work with fallback test generation even without API keys.
`;

fs.writeFileSync(envPath, envContent);

console.log('✅ Environment file created successfully!');
console.log('\n📝 Next steps:');
console.log('1. Edit the .env file and add your actual API keys');
console.log('2. OpenRouter API Key: https://openrouter.ai/keys');
console.log('3. Gemini API Key: https://makersuite.google.com/app/apikey');
console.log('4. Restart the backend server');
console.log('\n💡 Note: The system will work with fallback test generation even without API keys.'); 