#!/usr/bin/env node

const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

async function testBothFormats() {
  console.log('🧪 Testing both YAML and JSON file processing...\n');

  const swaggerDir = path.join(__dirname, 'swagger');
  const files = fs.readdirSync(swaggerDir);
  
  console.log('📁 Available files in swagger directory:');
  files.forEach(file => console.log(`  - ${file}`));
  console.log('');

  // Test each file
  for (const file of files) {
    if (file.endsWith('.yaml') || file.endsWith('.yml') || file.endsWith('.json')) {
      console.log(`\n🔍 Testing file: ${file}`);
      console.log('='.repeat(50));
      
      try {
        // Test 1: Upload the file
        console.log('1. Uploading file...');
        
        const formData = new FormData();
        const filePath = path.join(swaggerDir, file);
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
        const preview = testCases.substring(0, 300) + '...';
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
      
      console.log('\n' + '='.repeat(50));
    }
  }
  
  console.log('\n🎉 Testing completed!');
}

testBothFormats(); 