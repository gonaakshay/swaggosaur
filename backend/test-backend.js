#!/usr/bin/env node

const axios = require('axios');

async function testBackend() {
  console.log('🧪 Testing Swagosaur Backend...\n');

  try {
    // Test health endpoint
    console.log('1. Testing health endpoint...');
    const healthRes = await axios.get('http://localhost:5000/api/health');
    console.log('✅ Health check passed:', healthRes.data);

    // Test root endpoint
    console.log('\n2. Testing root endpoint...');
    const rootRes = await axios.get('http://localhost:5000/');
    console.log('✅ Root endpoint working:', rootRes.data);

    // Test agents endpoint
    console.log('\n3. Testing agents endpoint...');
    const agentsRes = await axios.get('http://localhost:5000/api/agents');
    console.log('✅ Agents endpoint working:', agentsRes.data);

    console.log('\n🎉 Backend is working correctly!');
    console.log('📝 You can now upload Swagger files and generate test cases.');

  } catch (error) {
    console.error('\n❌ Backend test failed:');
    
    if (error.code === 'ECONNREFUSED') {
      console.error('   - Backend server is not running');
      console.error('   - Please start the backend with: npm start');
    } else if (error.response) {
      console.error('   - Status:', error.response.status);
      console.error('   - Data:', error.response.data);
    } else {
      console.error('   - Error:', error.message);
    }
    
    console.log('\n🔧 To start the backend:');
    console.log('   1. cd backend');
    console.log('   2. npm start');
  }
}

testBackend(); 