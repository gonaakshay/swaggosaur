// backend/controllers/openRouterController.js
const axios = require('axios');
const fs = require('fs');
const path = require('path');

// OpenRouter API configuration
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_BASE_URL = process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1';
const QWEN3_MODEL = process.env.QWEN3_MODEL || 'openai/gpt-3.5-turbo';

// Helper function to find swagger file
const findSwaggerFile = (agentName) => {
  let swaggerPath = null;
  
  console.log(`🔍 Looking for swagger file for agent: ${agentName}`);
  
  // First, try the exact agent name with different extensions
  const extensions = ['.yaml', '.json', '.yml'];
  for (const ext of extensions) {
    const testPath = path.join(__dirname, `../swagger/${agentName}${ext}`);
    console.log(`  Trying: ${testPath}`);
    if (fs.existsSync(testPath)) {
      swaggerPath = testPath;
      console.log(`✅ Found file: ${swaggerPath}`);
      break;
    }
  }
  
  // If not found, try to find any file that contains the agent name
  if (!swaggerPath) {
    const swaggerDir = path.join(__dirname, '../swagger');
    if (fs.existsSync(swaggerDir)) {
      const files = fs.readdirSync(swaggerDir);
      console.log(`  Available files: ${files.join(', ')}`);
      for (const file of files) {
        const fileNameWithoutExt = file.replace(/\.(yaml|yml|json)$/i, '');
        if (fileNameWithoutExt === agentName) {
          swaggerPath = path.join(swaggerDir, file);
          console.log(`✅ Found file by name match: ${swaggerPath}`);
          break;
        }
      }
    }
  }
  
  // If still not found, try to find any file that starts with the agent name
  if (!swaggerPath) {
    const swaggerDir = path.join(__dirname, '../swagger');
    if (fs.existsSync(swaggerDir)) {
      const files = fs.readdirSync(swaggerDir);
      for (const file of files) {
        if (file.startsWith(agentName)) {
          swaggerPath = path.join(swaggerDir, file);
          console.log(`✅ Found file by prefix match: ${swaggerPath}`);
          break;
        }
      }
    }
  }
  
  if (!swaggerPath) {
    console.log(`❌ No file found for agent: ${agentName}`);
  }
  
  return swaggerPath;
};

const generateTestCases = async (req, res) => {
  try {
    const { agentName, testType = 'comprehensive' } = req.body;

    if (!agentName) {
      return res.status(400).json({ error: 'Agent name is required' });
    }

    // Find the Swagger file using the helper function
    const swaggerPath = findSwaggerFile(agentName);
    
    if (!swaggerPath) {
      console.error(`Swagger file not found for agent: ${agentName}`);
      console.error('Available files in swagger directory:');
      const swaggerDir = path.join(__dirname, '../swagger');
      if (fs.existsSync(swaggerDir)) {
        const files = fs.readdirSync(swaggerDir);
        files.forEach(file => console.error(`  - ${file}`));
      }
      return res.status(404).json({ 
        error: `Swagger spec not found for agent: ${agentName}. Please upload a Swagger file first.`,
        availableFiles: fs.existsSync(swaggerDir) ? fs.readdirSync(swaggerDir) : []
      });
    }

    const swaggerContent = fs.readFileSync(swaggerPath, 'utf8');

    // Create prompt for Qwen3
    const prompt = createTestGenerationPrompt(swaggerContent, testType);

    try {
      // Check if OpenRouter API key is configured
      if (!OPENROUTER_API_KEY) {
        console.log('OpenRouter API key not configured, using fallback test generation');
        const fallbackTests = generateFallbackTestCases(swaggerContent, testType, agentName);
        
        res.status(200).json({
          success: true,
          testCases: fallbackTests,
          agentName: agentName,
          testType: testType,
          source: 'fallback',
          warning: 'OpenRouter API key not configured. Generated fallback test cases.'
        });
        return;
      }

      // Generate test cases using Qwen3 via OpenRouter
      const result = await generateWithQwen3(prompt);
      
      res.status(200).json({
        success: true,
        testCases: result.content,
        agentName: agentName,
        testType: testType,
        source: 'qwen3-openrouter',
        tokenUsage: result.tokenUsage
      });
    } catch (qwenError) {
      // If Qwen3 fails, generate fallback test cases
      console.log('Qwen3 API failed, generating fallback test cases:', qwenError.message);
      
      const fallbackTests = generateFallbackTestCases(swaggerContent, testType, agentName);
      
      res.status(200).json({
        success: true,
        testCases: fallbackTests,
        agentName: agentName,
        testType: testType,
        source: 'fallback',
        warning: 'Qwen3 API failed. Generated fallback test cases instead.'
      });
    }

  } catch (error) {
    console.error('Error generating test cases:', error);
    res.status(500).json({ 
      error: 'Failed to generate test cases',
      details: error.message 
    });
  }
};

const generateWithQwen3 = async (prompt) => {
  try {
    const response = await axios.post(`${OPENROUTER_BASE_URL}/chat/completions`, {
      model: QWEN3_MODEL,
      messages: [
        {
          role: 'system',
          content: 'You are an expert API testing engineer. Generate comprehensive test cases for OpenAPI/Swagger specifications.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 4000,
      temperature: 0.7,
      top_p: 0.9
    }, {
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'Swagosaur API Testing Tool'
      },
      timeout: 60000 // 60 second timeout
    });

    if (response.data && response.data.choices && response.data.choices[0]) {
      // Extract token usage information
      const tokenUsage = response.data.usage || {};
      const promptTokens = tokenUsage.prompt_tokens || 0;
      const completionTokens = tokenUsage.completion_tokens || 0;
      const totalTokens = tokenUsage.total_tokens || 0;
      
      console.log(`📊 Token Usage for ${QWEN3_MODEL}:`);
      console.log(`  - Prompt tokens: ${promptTokens}`);
      console.log(`  - Completion tokens: ${completionTokens}`);
      console.log(`  - Total tokens: ${totalTokens}`);
      console.log(`  - Estimated cost: $${((totalTokens / 1000) * 0.002).toFixed(4)} USD`);
      
      // Return both content and token usage
      return {
        content: response.data.choices[0].message.content,
        tokenUsage: {
          promptTokens,
          completionTokens,
          totalTokens,
          estimatedCost: ((totalTokens / 1000) * 0.002).toFixed(4)
        }
      };
    } else {
      throw new Error('Invalid response from Qwen3 API');
    }
  } catch (error) {
    console.error('Qwen3 API Error:', error.response?.data || error.message);
    throw error;
  }
};

const generateSpecificTestCases = async (req, res) => {
  try {
    const { agentName, endpoint, method, testScenario } = req.body;

    if (!agentName || !endpoint || !method) {
      return res.status(400).json({ error: 'Agent name, endpoint, and method are required' });
    }

    // Find the Swagger file using the helper function
    const swaggerPath = findSwaggerFile(agentName);
    
    if (!swaggerPath) {
      console.error(`Swagger file not found for agent: ${agentName}`);
      console.error('Available files in swagger directory:');
      const swaggerDir = path.join(__dirname, '../swagger');
      if (fs.existsSync(swaggerDir)) {
        const files = fs.readdirSync(swaggerDir);
        files.forEach(file => console.error(`  - ${file}`));
      }
      return res.status(404).json({ 
        error: `Swagger spec not found for agent: ${agentName}. Please upload a Swagger file first.`,
        availableFiles: fs.existsSync(swaggerDir) ? fs.readdirSync(swaggerDir) : []
      });
    }

    const swaggerContent = fs.readFileSync(swaggerPath, 'utf8');

    // Create specific test prompt
    const prompt = createSpecificTestPrompt(swaggerContent, endpoint, method, testScenario);

    try {
      // Generate specific test cases using Qwen3
      const result = await generateWithQwen3(prompt);
      
      res.status(200).json({
        success: true,
        testCases: result.content,
        agentName: agentName,
        endpoint: endpoint,
        method: method,
        testScenario: testScenario,
        source: 'qwen3-openrouter',
        tokenUsage: result.tokenUsage
      });
    } catch (qwenError) {
      // If Qwen3 fails, generate fallback specific test cases
      console.log('Qwen3 API failed, generating fallback specific test cases:', qwenError.message);
      
      const fallbackTests = generateFallbackSpecificTests(endpoint, method, testScenario);
      
      res.status(200).json({
        success: true,
        testCases: fallbackTests,
        agentName: agentName,
        endpoint: endpoint,
        method: method,
        testScenario: testScenario,
        source: 'fallback',
        warning: 'Qwen3 API failed. Generated fallback test cases instead.'
      });
    }

  } catch (error) {
    console.error('Error generating specific test cases:', error);
    res.status(500).json({ 
      error: 'Failed to generate specific test cases',
      details: error.message 
    });
  }
};

const createTestGenerationPrompt = (swaggerContent, testType) => {
  const basePrompt = `You are an expert API testing engineer. Generate comprehensive test cases for the following OpenAPI/Swagger specification.

Swagger Specification:
${swaggerContent}

Please generate test cases in the following format:

## Test Cases for ${testType} Testing

### 1. [Endpoint Name] - [HTTP Method]
**Description:** [Brief description of what this test validates]

**Test Case:** [Test case name]
- **URL:** [Full URL with parameters]
- **Method:** [HTTP Method]
- **Headers:** [Required headers]
- **Request Body:** [If applicable, provide sample request body]
- **Expected Status Code:** [Expected HTTP status code]
- **Expected Response:** [Expected response structure or validation]
- **Test Data:** [Sample test data to use]

**Test Scenarios:**
1. [Positive test scenario]
2. [Negative test scenario - invalid input]
3. [Edge case scenario]
4. [Authentication/Authorization test if applicable]

### 2. [Next Endpoint] - [HTTP Method]
[Continue for all endpoints...]

## Additional Test Considerations:
- Error handling tests
- Validation tests
- Performance considerations
- Security tests (if applicable)

Please provide practical, executable test cases that can be used with tools like Postman, curl, or automated testing frameworks.`;

  return basePrompt;
};

const createSpecificTestPrompt = (swaggerContent, endpoint, method, testScenario) => {
  const prompt = `Generate specific test cases for the following API endpoint:

Swagger Specification:
${swaggerContent}

Target Endpoint: ${endpoint}
HTTP Method: ${method}
Test Scenario: ${testScenario || 'comprehensive'}

Please provide:
1. Positive test cases with valid data
2. Negative test cases with invalid data
3. Edge cases
4. Sample request/response examples
5. Expected status codes and error messages

Format the response as executable test cases that can be used immediately.`;

  return prompt;
};

const generateFallbackTestCases = (swaggerContent, testType, agentName) => {
  // Try to parse as JSON first, then YAML
  let endpoints = [];
  
  try {
    // Try to parse as JSON
    const jsonData = JSON.parse(swaggerContent);
    if (jsonData.paths) {
      Object.keys(jsonData.paths).forEach(path => {
        Object.keys(jsonData.paths[path]).forEach(method => {
          endpoints.push({
            path: path,
            method: method.toUpperCase()
          });
        });
      });
    }
    console.log(`✅ JSON parsing successful for ${agentName}, found ${endpoints.length} endpoints`);
  } catch (jsonError) {
    console.log(`JSON parsing failed for ${agentName}, trying YAML parsing...`);
    
    // If JSON parsing fails, try YAML parsing
    try {
      const lines = swaggerContent.split('\n');
      let currentPath = '';
      let inPaths = false;
      let indentLevel = 0;
      
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const trimmedLine = line.trim();
        
        // Skip empty lines
        if (!trimmedLine) continue;
        
        // Calculate indentation level
        const indent = line.length - line.trimStart().length;
        
        // Check if we're in the paths section
        if (trimmedLine === 'paths:') {
          inPaths = true;
          indentLevel = indent;
          continue;
        }
        
        // If we're not in paths section, skip
        if (!inPaths) continue;
        
        // If we hit another top-level section, stop parsing paths
        if (indent <= indentLevel && trimmedLine !== 'paths:' && !trimmedLine.startsWith('paths:')) {
          break;
        }
        
        // Find path definitions (lines that start with / and are at the correct indentation level)
        if (trimmedLine.startsWith('/') && indent === indentLevel + 2) {
          currentPath = trimmedLine;
          console.log(`Found path: ${currentPath}`);
        }
        
        // Find HTTP methods (indented lines ending with :)
        if (indent === indentLevel + 4 && trimmedLine.includes(':')) {
          const methodMatch = trimmedLine.match(/^(get|post|put|delete|patch):/i);
          if (methodMatch && currentPath) {
            const method = methodMatch[1].toUpperCase();
            endpoints.push({
              path: currentPath,
              method: method
            });
            console.log(`Found method: ${method} for path: ${currentPath}`);
          }
        }
      }
      
      console.log(`✅ YAML parsing successful for ${agentName}, found ${endpoints.length} endpoints`);
    } catch (yamlError) {
      console.error('Failed to parse both JSON and YAML:', yamlError);
      console.error('Content preview:', swaggerContent.substring(0, 200) + '...');
      
      // Return a basic test case if parsing fails
      endpoints = [
        { path: '/api/endpoint', method: 'GET' },
        { path: '/api/endpoint', method: 'POST' }
      ];
    }
  }

  // Generate basic test cases
  let testCases = `# Test Cases for ${agentName} - ${testType} Testing\n\n`;
  testCases += `Generated using fallback system (Qwen3 API unavailable)\n\n`;

  endpoints.forEach((endpoint, index) => {
    testCases += `## ${index + 1}. ${endpoint.method} ${endpoint.path}\n\n`;
    testCases += `**Description:** Test ${endpoint.method} request to ${endpoint.path}\n\n`;
    
    testCases += `### Test Case: Basic ${endpoint.method} Request\n`;
    testCases += `- **URL:** \`${endpoint.path}\`\n`;
    testCases += `- **Method:** ${endpoint.method}\n`;
    testCases += `- **Headers:** \`Content-Type: application/json\`\n`;
    
    if (endpoint.method === 'POST' || endpoint.method === 'PUT' || endpoint.method === 'PATCH') {
      testCases += `- **Request Body:** \`{}\`\n`;
    }
    
    testCases += `- **Expected Status Code:** 200\n`;
    testCases += `- **Expected Response:** JSON response\n\n`;
    
    testCases += `### Test Scenarios:\n`;
    testCases += `1. **Positive Test:** Valid request with proper headers\n`;
    testCases += `2. **Negative Test:** Invalid request format\n`;
    testCases += `3. **Edge Case:** Empty request body (if applicable)\n\n`;
  });

  return testCases;
};

const generateFallbackSpecificTests = (endpoint, method, testScenario) => {
  let testCases = `# Specific Test Cases for ${method} ${endpoint}\n\n`;
  testCases += `Test Scenario: ${testScenario || 'comprehensive'}\n\n`;
  testCases += `Generated using fallback system (Qwen3 API unavailable)\n\n`;

  testCases += `## Test Case 1: Basic ${method} Request\n`;
  testCases += `- **URL:** \`${endpoint}\`\n`;
  testCases += `- **Method:** ${method}\n`;
  testCases += `- **Headers:** \`Content-Type: application/json\`\n`;
  
  if (method === 'POST' || method === 'PUT' || method === 'PATCH') {
    testCases += `- **Request Body:** \`{}\`\n`;
  }
  
  testCases += `- **Expected Status Code:** 200\n`;
  testCases += `- **Expected Response:** JSON response\n\n`;

  testCases += `## Test Case 2: Invalid Request\n`;
  testCases += `- **URL:** \`${endpoint}\`\n`;
  testCases += `- **Method:** ${method}\n`;
  testCases += `- **Headers:** \`Content-Type: application/json\`\n`;
  
  if (method === 'POST' || method === 'PUT' || method === 'PATCH') {
    testCases += `- **Request Body:** \`{"invalid": "data"}\`\n`;
  }
  
  testCases += `- **Expected Status Code:** 400\n`;
  testCases += `- **Expected Response:** Error message\n\n`;

  return testCases;
};

module.exports = {
  generateTestCases,
  generateSpecificTestCases
}; 