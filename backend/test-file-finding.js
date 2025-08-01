#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Copy the findSwaggerFile function from the controller
const findSwaggerFile = (agentName) => {
  let swaggerPath = null;
  
  // First, try the exact agent name with different extensions
  const extensions = ['.yaml', '.json', '.yml'];
  for (const ext of extensions) {
    const testPath = path.join(__dirname, `swagger/${agentName}${ext}`);
    if (fs.existsSync(testPath)) {
      swaggerPath = testPath;
      break;
    }
  }
  
  // If not found, try to find any file that contains the agent name
  if (!swaggerPath) {
    const swaggerDir = path.join(__dirname, 'swagger');
    if (fs.existsSync(swaggerDir)) {
      const files = fs.readdirSync(swaggerDir);
      for (const file of files) {
        const fileNameWithoutExt = file.replace(/\.(yaml|yml|json)$/i, '');
        if (fileNameWithoutExt === agentName) {
          swaggerPath = path.join(swaggerDir, file);
          break;
        }
      }
    }
  }
  
  // If still not found, try to find any file that starts with the agent name
  if (!swaggerPath) {
    const swaggerDir = path.join(__dirname, 'swagger');
    if (fs.existsSync(swaggerDir)) {
      const files = fs.readdirSync(swaggerDir);
      for (const file of files) {
        if (file.startsWith(agentName)) {
          swaggerPath = path.join(swaggerDir, file);
          break;
        }
      }
    }
  }
  
  return swaggerPath;
};

console.log('🧪 Testing file finding logic...\n');

// Test with the actual file name
const testCases = [
  'openapi-sample',
  'openapi-sample.json',
  'openapi-sample.yaml',
  'openapi-sample.yml',
  'openapi',
  'sample'
];

testCases.forEach(agentName => {
  console.log(`Testing agent name: "${agentName}"`);
  const foundPath = findSwaggerFile(agentName);
  if (foundPath) {
    console.log(`✅ Found: ${foundPath}`);
  } else {
    console.log(`❌ Not found`);
  }
  console.log('');
});

// List all available files
console.log('📁 Available files in swagger directory:');
const swaggerDir = path.join(__dirname, 'swagger');
if (fs.existsSync(swaggerDir)) {
  const files = fs.readdirSync(swaggerDir);
  files.forEach(file => {
    console.log(`  - ${file}`);
  });
} 