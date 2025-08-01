#!/usr/bin/env node

const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

async function testUpload() {
  console.log('🧪 Testing file upload and test generation...\n');

  try {
    // Test 1: Upload the openapi-sample.json file
    console.log('1. Uploading openapi-sample.json...');
    
    const formData = new FormData();
    const filePath = path.join(__dirname, 'swagger', 'openapi-sample.json');
    
    if (!fs.existsSync(filePath)) {
      console.error('❌ File not found:', filePath);
      return;
    }
    
    formData.append('swagger', fs.createReadStream(filePath));
    
    const uploadRes = await axios.post('http://localhost:5000/api/upload', formData, {
      headers: {
        ...formData.getHeaders(),
      },
      timeout: 30000,
    });
    
    console.log('✅ Upload successful!');
    console.log('Agent name:', uploadRes.data.agentName);
    console.log('Endpoints found:', uploadRes.data.endpoints.length);
    
    // Test 2: Generate test cases
    console.log('\n2. Generating test cases...');
    
    const testRes = await axios.post('http://localhost:5000/api/generate-test-cases', {
      agentName: uploadRes.data.agentName,
      testType: 'comprehensive'
    }, {
      timeout: 60000,
    });
    
    console.log('✅ Test generation successful!');
    console.log('Source:', testRes.data.source);
    if (testRes.data.warning) {
      console.log('Warning:', testRes.data.warning);
    }
    
    // Show a preview of the generated tests
    const testCases = testRes.data.testCases;
    const preview = testCases.substring(0, 500) + '...';
    console.log('\n📝 Test cases preview:');
    console.log(preview);
    
  } catch (error) {
    console.error('❌ Test failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', error.response.data);
    } else {
      console.error('Error:', error.message);
    }
  }
}

testUpload(); 