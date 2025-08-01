const { runTests } = require('./testRunner');

// Sample endpoints for testing
const testEndpoints = [
  { method: 'GET', path: '/posts' },
  { method: 'POST', path: '/posts' },
  { method: 'GET', path: '/posts/{id}' },
  { method: 'GET', path: '/users' }
];

async function testMockServer() {
  console.log('🧪 Testing mock server integration...');
  
  try {
    const results = await runTests(testEndpoints);
    
    console.log(`\n📊 Test Results (${results.length} tests):`);
    console.log('=' .repeat(50));
    
    results.forEach((result, index) => {
      console.log(`\n${index + 1}. ${result.method} ${result.endpoint}`);
      console.log(`   Status: ${result.status}`);
      console.log(`   Result: ${result.result}`);
      console.log(`   Response Time: ${result.responseTime}ms`);
      
      if (result.errors && result.errors.length > 0) {
        console.log(`   ❌ Errors: ${result.errors.join(', ')}`);
      } else {
        console.log(`   ✅ Success`);
      }
    });
    
    const passedTests = results.filter(r => r.result === 'PASS').length;
    const failedTests = results.filter(r => r.result === 'FAIL').length;
    
    console.log('\n' + '=' .repeat(50));
    console.log(`🎯 Summary: ${passedTests} passed, ${failedTests} failed`);
    
    if (failedTests === 0) {
      console.log('🎉 All tests passed! Mock server integration is working correctly.');
    } else {
      console.log('⚠️  Some tests failed. Check the errors above.');
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testMockServer(); 