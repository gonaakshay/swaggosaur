# Environment Setup Guide

## 🔐 API Key Security

Your API keys are now securely stored in environment variables instead of being hardcoded in the source code.

## 📁 Files Created/Updated

### 1. `.env` File
- **Location:** `backend/.env`
- **Purpose:** Contains your actual API keys and configuration
- **Security:** This file is ignored by Git (added to `.gitignore`)

### 2. `config.env.example` File
- **Location:** `backend/config.env.example`
- **Purpose:** Template file showing required environment variables
- **Security:** Safe to commit to Git (contains example values)

### 3. `.gitignore` File
- **Location:** `backend/.gitignore`
- **Purpose:** Prevents sensitive files from being committed to Git

## 🔧 Environment Variables

### OpenRouter API Configuration
```env
OPENROUTER_API_KEY=your_openrouter_api_key_here
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
QWEN3_MODEL=openai/gpt-3.5-turbo
```

### Gemini API Configuration (Fallback)
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### Server Configuration
```env
PORT=5000
NODE_ENV=development
MOCK_PORT=5001
```

## 🚀 How to Set Up

### For New Development Setup:
1. Copy `config.env.example` to `.env`:
   ```bash
   cp config.env.example .env
   ```

2. Edit `.env` file and replace the example values with your actual API keys:
   ```bash
   # Replace with your actual OpenRouter API key
   OPENROUTER_API_KEY=sk-or-v1-your-actual-key-here
   
   # Replace with your actual Gemini API key (optional)
   GEMINI_API_KEY=your-actual-gemini-key-here
   ```

### For Production:
1. Set environment variables on your production server
2. Never commit the `.env` file to version control
3. Use different API keys for production and development

## 🔍 Verification

To verify your environment setup is working:

```bash
# Test OpenRouter integration
node test-openrouter.js

# Test full API integration
node test-openrouter-endpoint.js
```

## 🛡️ Security Best Practices

1. **Never commit `.env` files** to version control
2. **Use different API keys** for development and production
3. **Rotate API keys** regularly
4. **Monitor API usage** to detect unauthorized access
5. **Use environment-specific configurations**

## 📝 API Key Sources

- **OpenRouter API Key:** https://openrouter.ai/keys
- **Gemini API Key:** https://makersuite.google.com/app/apikey

## 🔄 Updating API Keys

To update your API keys:

1. Edit the `.env` file
2. Replace the old key with the new key
3. Restart the server
4. Test the integration

## ⚠️ Important Notes

- The `.env` file is automatically created from `config.env.example`
- The `.gitignore` file ensures `.env` is never committed
- Environment variables are loaded automatically by the server
- Fallback values are provided for non-critical configurations 