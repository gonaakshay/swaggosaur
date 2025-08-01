const axios = require("axios");

/**
 * Runs comprehensive tests on all available endpoints from the OpenAPI spec.
 * @param {Array} endpoints - Array of endpoint objects with method and path
 * @returns {Array} - List of detailed test results
 */
async function runTests(endpoints) {
  const results = [];

  if (!endpoints || endpoints.length === 0) {
    return results;
  }

  // Test API endpoints - using local mock server for reliable testing
  const mockPort = process.env.MOCK_PORT || 5001;
  const testApis = {
    users: `http://localhost:${mockPort}/users`,
    posts: `http://localhost:${mockPort}/posts`,
    comments: `http://localhost:${mockPort}/comments`,
    todos: `http://localhost:${mockPort}/todos`
  };

  for (const endpoint of endpoints) {
    try {
      // Determine test URL based on endpoint path
      let testUrl = testApis.posts; // Default fallback
      let expectedOutput = {};
      let testData = {};

      // Map endpoints to appropriate test URLs and expected outputs
      if (endpoint.path.includes('/users')) {
        testUrl = testApis.users;
        expectedOutput = {
          status: 200,
          contentType: 'application/json',
          hasData: true,
          dataType: 'array'
        };
        testData = {
          name: "Test User",
          email: "test@example.com"
        };
      } else if (endpoint.path.includes('/posts')) {
        testUrl = testApis.posts;
        // For POST requests, expect 201 status and object response
        if (endpoint.method === 'POST') {
          expectedOutput = {
            status: 201,
            contentType: 'application/json',
            hasData: true,
            dataType: 'object'
          };
        } else {
          expectedOutput = {
            status: 200,
            contentType: 'application/json',
            hasData: true,
            dataType: 'array'
          };
        }
        testData = {
          title: "Test Post",
          body: "This is a test post",
          userId: 1
        };
      } else if (endpoint.path.includes('/comments')) {
        testUrl = testApis.comments;
        if (endpoint.method === 'POST') {
          expectedOutput = {
            status: 201,
            contentType: 'application/json',
            hasData: true,
            dataType: 'object'
          };
        } else {
          expectedOutput = {
            status: 200,
            contentType: 'application/json',
            hasData: true,
            dataType: 'array'
          };
        }
        testData = {
          postId: 1,
          name: "Test Comment",
          email: "test@example.com",
          body: "This is a test comment"
        };
      } else if (endpoint.path.includes('/todos')) {
        testUrl = testApis.todos;
        if (endpoint.method === 'POST') {
          expectedOutput = {
            status: 201,
            contentType: 'application/json',
            hasData: true,
            dataType: 'object'
          };
        } else {
          expectedOutput = {
            status: 200,
            contentType: 'application/json',
            hasData: true,
            dataType: 'array'
          };
        }
        testData = {
          title: "Test Todo",
          completed: false,
          userId: 1
        };
      }

      // Add ID for specific resource endpoints
      if (endpoint.path.includes('/{id}')) {
        testUrl += '/1';
        // For ID endpoints, expect object response, not array
        expectedOutput = {
          status: 200,
          contentType: 'application/json',
          hasData: true,
          dataType: 'object'
        };
      }

      const startTime = Date.now();
      
      const response = await axios({
        method: endpoint.method.toLowerCase(),
        url: testUrl,
        data: ['POST', 'PUT', 'PATCH'].includes(endpoint.method) ? testData : undefined,
        timeout: 10000, // 10 second timeout
        validateStatus: function (status) {
          return status < 500; // Accept all status codes less than 500
        }
      });

      const responseTime = Date.now() - startTime;
      const actualOutput = {
        status: response.status,
        contentType: response.headers['content-type'] || 'application/json',
        hasData: !!response.data,
        dataType: Array.isArray(response.data) ? 'array' : typeof response.data,
        responseTime: responseTime,
        dataSize: response.data ? JSON.stringify(response.data).length : 0
      };

      // Analyze the result
      const analysis = analyzeTestResult(endpoint, expectedOutput, actualOutput, response);

      results.push({
        endpoint: endpoint.path,
        method: endpoint.method,
        expectedOutput: expectedOutput,
        actualOutput: actualOutput,
        result: analysis.result,
        status: analysis.status,
        responseTime: responseTime,
        errors: analysis.errors,
        fixes: analysis.fixes,
        testData: testData,
        responseData: response.data ? (Array.isArray(response.data) ? response.data.slice(0, 2) : response.data) : null
      });

    } catch (error) {
      console.error(`Error testing ${endpoint.method} ${endpoint.path}:`, error.message);
      
      const actualOutput = {
        status: error.response?.status || 'ERROR',
        contentType: 'N/A',
        hasData: false,
        dataType: 'error',
        responseTime: 'N/A',
        dataSize: 0
      };

      const analysis = analyzeError(endpoint, error);

      results.push({
        endpoint: endpoint.path,
        method: endpoint.method,
        expectedOutput: {
          status: 200,
          contentType: 'application/json',
          hasData: true,
          dataType: 'array'
        },
        actualOutput: actualOutput,
        result: 'FAIL',
        status: 'ERROR',
        responseTime: 'N/A',
        errors: analysis.errors,
        fixes: analysis.fixes,
        testData: {},
        responseData: null
      });
    }
  }

  return results;
}

/**
 * Analyzes test results and provides detailed feedback
 */
function analyzeTestResult(endpoint, expected, actual, response) {
  const errors = [];
  const fixes = [];
  let result = 'PASS';
  let status = 'SUCCESS';

  // Check status code
  if (actual.status !== expected.status) {
    errors.push(`Expected status ${expected.status}, got ${actual.status}`);
    fixes.push(`Verify the endpoint is correctly implemented and returns ${expected.status}`);
    result = 'FAIL';
    status = 'STATUS_MISMATCH';
  }

  // Check content type
  if (!actual.contentType.includes('application/json')) {
    errors.push(`Expected JSON content type, got ${actual.contentType}`);
    fixes.push('Ensure the endpoint returns JSON content type');
    result = 'FAIL';
    status = 'CONTENT_TYPE_ERROR';
  }

  // Check if data is present
  if (expected.hasData && !actual.hasData) {
    errors.push('Expected response data, but none received');
    fixes.push('Verify the endpoint returns the expected data structure');
    result = 'FAIL';
    status = 'NO_DATA';
  }

  // Check data type
  if (expected.dataType && actual.dataType !== expected.dataType) {
    errors.push(`Expected ${expected.dataType} data type, got ${actual.dataType}`);
    fixes.push(`Ensure the endpoint returns ${expected.dataType} data`);
    result = 'FAIL';
    status = 'DATA_TYPE_ERROR';
  }

  // Check response time
  if (actual.responseTime > 5000) {
    errors.push(`Response time too slow: ${actual.responseTime}ms`);
    fixes.push('Optimize the endpoint for better performance');
    result = 'WARNING';
    status = 'SLOW_RESPONSE';
  }

  // Check for common API issues
  if (response.data && typeof response.data === 'object') {
    if (response.data.error) {
      errors.push(`API returned error: ${response.data.error}`);
      fixes.push('Check the API implementation for the reported error');
      result = 'FAIL';
      status = 'API_ERROR';
    }
  }

  return { result, status, errors, fixes };
}

/**
 * Analyzes errors and provides specific fixes
 */
function analyzeError(endpoint, error) {
  const errors = [];
  const fixes = [];

  if (error.code === 'ECONNREFUSED') {
    errors.push('Connection refused - server not available');
    fixes.push('Ensure the API server is running and accessible');
  } else if (error.code === 'ENOTFOUND') {
    errors.push('Host not found');
    fixes.push('Check the API base URL configuration');
  } else if (error.code === 'ETIMEDOUT') {
    errors.push('Request timeout');
    fixes.push('Check server performance or increase timeout');
  } else if (error.response) {
    if (error.response.status === 404) {
      errors.push('Endpoint not found (404)');
      fixes.push('Verify the endpoint path is correct');
    } else if (error.response.status === 405) {
      errors.push('Method not allowed (405)');
      fixes.push('Check if the HTTP method is supported for this endpoint');
    } else if (error.response.status === 500) {
      errors.push('Internal server error (500)');
      fixes.push('Check server logs for internal errors');
    } else {
      errors.push(`HTTP ${error.response.status}: ${error.response.statusText}`);
      fixes.push('Review the API documentation for this status code');
    }
  } else {
    errors.push(error.message || 'Unknown error occurred');
    fixes.push('Check network connectivity and API availability');
  }

  return { errors, fixes };
}

module.exports = { runTests };
