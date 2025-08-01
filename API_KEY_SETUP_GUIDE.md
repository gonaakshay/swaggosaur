# 🔑 API Key Setup Guide

## 📋 **Required API Keys**

Your project uses **2 API keys** for optimal functionality:

### **1. OpenRouter API Key (Primary)**
- **Purpose**: Access to Qwen3 model for test case generation
- **Cost**: $0.002 per 1,000 tokens (~$0.01 per API test generation)
- **Required**: For AI-powered test generation

### **2. Gemini API Key (Optional)**
- **Purpose**: Fallback AI model
- **Cost**: Free tier available
- **Required**: Optional, system works without it

## 🚀 **Step-by-Step Setup**

### **Step 1: Get OpenRouter API Key**

1. **Visit OpenRouter**: https://openrouter.ai/keys
2. **Sign up/Login**: Create account or sign in
3. **Create API Key**:
   - Click "Create Key"
   - Name: "Swagosaur API Testing"
   - Copy the key (starts with `sk-or-v1-`)

### **Step 2: Get Gemini API Key (Optional)**

1. **Visit Google AI Studio**: https://makersuite.google.com/app/apikey
2. **Sign in**: Use your Google account
3. **Create API Key**:
   - Click "Create API Key"
   - Copy the generated key

### **Step 3: Configure Your Project**

1. **Open `.env` file** in `backend/` directory
2. **Replace placeholder values**:

```env
# OpenRouter API Configuration
OPENROUTER_API_KEY=sk-or-v1-your-actual-openrouter-key-here
OPENROUTER_BASE_URL=https://openrouter.ai/api/v1
QWEN3_MODEL=openai/gpt-3.5-turbo

# Gemini API Configuration (optional)
GEMINI_API_KEY=your-actual-gemini-key-here

# Server Configuration
PORT=5000
NODE_ENV=development
MOCK_PORT=5001
```

### **Step 4: Restart Your Server**

```bash
# Stop current server (Ctrl+C)
# Then restart:
cd backend
node server.js
```

## 💰 **Cost Information**

### **OpenRouter Pricing**
- **Cost**: $0.002 per 1,000 tokens
- **Typical usage**: 2,000-5,000 tokens per generation
- **Cost per generation**: $0.004-$0.010 USD
- **Monthly cost (10 APIs)**: $0.04-$0.12

### **Free Alternatives**
- **Fallback system**: Works without API keys
- **Local generation**: Free test case generation
- **No dependency**: System always functional

## 🔧 **Troubleshooting**

### **If API Key Not Working**
1. **Check format**: OpenRouter keys start with `sk-or-v1-`
2. **Verify key**: Test in OpenRouter dashboard
3. **Check balance**: Ensure account has credits
4. **Restart server**: After adding keys

### **If No API Keys**
- **System still works**: Uses fallback generation
- **Free test cases**: Basic but functional
- **No cost**: Completely free operation

## 🎯 **Quick Commands**

```bash
# Setup environment file
cd backend
node setup-env.js

# Edit .env file with your keys
notepad .env

# Start server
node server.js

# Test the system
node test-both-formats.js
```

## 📊 **What You Get With API Keys**

### **With OpenRouter API Key**
- ✅ AI-powered test generation
- ✅ Comprehensive test cases
- ✅ Multiple scenarios (positive/negative/edge cases)
- ✅ Professional quality output
- ✅ Cost: ~$0.01 per generation

### **Without API Keys (Fallback)**
- ✅ Basic test generation
- ✅ All endpoints covered
- ✅ Functional test cases
- ✅ Completely free
- ✅ Always available

## 🚀 **Ready to Start**

1. **Get your OpenRouter API key** from https://openrouter.ai/keys
2. **Add it to `.env` file**
3. **Restart your server**
4. **Start generating test cases!**

The system is designed to work with or without API keys, so you can start using it immediately! 🎉 