// backend/test-openrouter-endpoint.js
const axios = require('axios');
const fs = require('fs');
const path = require('path');

async function testOpenRouterEndpoint() {
  console.log('🧪 Testing OpenRouter integration with API endpoint...');
  
  try {
    // First, let's create a simple test swagger file
    const testSwagger = `
openapi: 3.0.0
info:
  title: Test API
  version: 1.0.0
paths:
  /users:
    get:
      summary: Get users
      responses:
        '200':
          description: List of users
  /posts:
    get:
      summary: Get posts
      responses:
        '200':
          description: List of posts
    post:
      summary: Create post
      responses:
        '201':
          description: Post created
`;

    // Save test swagger file
    const swaggerDir = path.join(__dirname, 'swagger');
    if (!fs.existsSync(swaggerDir)) {
      fs.mkdirSync(swaggerDir, { recursive: true });
    }
    
    const testSwaggerPath = path.join(swaggerDir, 'test-api.yaml');
    fs.writeFileSync(testSwaggerPath, testSwagger);
    
    console.log('📁 Created test swagger file:', testSwaggerPath);
    
    // Test the generate-test-cases endpoint
    const response = await axios.post('http://localhost:5000/api/generate-test-cases', {
      agentName: 'test-api',
      testType: 'comprehensive'
    }, {
      timeout: 60000
    });
    
    console.log('✅ API Response:');
    console.log('Status:', response.status);
    console.log('Success:', response.data.success);
    console.log('Source:', response.data.source);
    console.log('Agent Name:', response.data.agentName);
    
    if (response.data.testCases) {
      console.log('\n📝 Generated Test Cases (first 500 chars):');
      console.log(response.data.testCases.substring(0, 500) + '...');
    }
    
    // Clean up
    fs.unlinkSync(testSwaggerPath);
    console.log('🧹 Cleaned up test file');
    
  } catch (error) {
    console.error('❌ Error testing OpenRouter endpoint:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error('Message:', error.message);
    }
  }
}

testOpenRouterEndpoint(); 