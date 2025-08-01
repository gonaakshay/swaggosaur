const { spawn } = require('child_process');
const { startMockServer } = require('./mockServer');

// Function to find an available port
function findAvailablePort(startPort) {
  return new Promise((resolve) => {
    const net = require('net');
    const server = net.createServer();
    
    server.listen(startPort, () => {
      const port = server.address().port;
      server.close(() => resolve(port));
    });
    
    server.on('error', () => {
      resolve(findAvailablePort(startPort + 1));
    });
  });
}

// Function to start the main server
async function startMainServer() {
  try {
    console.log('🚀 Starting Swagosaur backend...');
    
    // Find available port for main server
    const mainPort = await findAvailablePort(5000);
    console.log(`📍 Main server will use port: ${mainPort}`);
    
    // Find available port for mock server
    const mockPort = await findAvailablePort(5001);
    console.log(`📍 Mock server will use port: ${mockPort}`);
    
    // Set environment variables for ports
    process.env.PORT = mainPort;
    process.env.MOCK_PORT = mockPort;
    
    // Start mock server first
    console.log('🎭 Starting mock server...');
    await startMockServer();
    
    // Start main server
    console.log('🔧 Starting main server...');
    const serverProcess = spawn('node', ['server.js'], {
      stdio: 'inherit',
      env: { ...process.env, PORT: mainPort, MOCK_PORT: mockPort }
    });
    
    // Handle server process events
    serverProcess.on('error', (error) => {
      console.error('❌ Failed to start server:', error);
    });
    
    serverProcess.on('exit', (code) => {
      if (code !== 0) {
        console.error(`❌ Server exited with code ${code}`);
        console.log('🔄 Restarting server in 3 seconds...');
        setTimeout(startMainServer, 3000);
      }
    });
    
    // Handle process termination
    process.on('SIGINT', () => {
      console.log('\n🛑 Shutting down servers...');
      serverProcess.kill('SIGINT');
      process.exit(0);
    });
    
    process.on('SIGTERM', () => {
      console.log('\n🛑 Shutting down servers...');
      serverProcess.kill('SIGTERM');
      process.exit(0);
    });
    
  } catch (error) {
    console.error('❌ Error starting servers:', error);
    console.log('🔄 Retrying in 5 seconds...');
    setTimeout(startMainServer, 5000);
  }
}

// Start the servers
startMainServer(); 