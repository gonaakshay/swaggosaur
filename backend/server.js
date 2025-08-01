const express = require("express");
const cors = require("cors");

// Load environment variables
require('dotenv').config();

// Import mock server
const { startMockServer } = require('./mockServer');

const app = express();

// Configure CORS with more permissive settings
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  credentials: true
}));

app.use(express.json());

// Import and use agent routes
const agentRoutes = require('./routes/agentRoutes');
app.use('/api', agentRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "Swagosaur backend is running" });
});

// Root endpoint
app.get("/", (req, res) => {
  res.json({ 
    status: "OK", 
    message: "Swagosaur backend is running",
    endpoints: {
      health: "/api/health",
      upload: "/api/upload",
      test: "/api/test",
      agents: "/api/agents",
      generateTests: "/api/generate-test-cases"
    }
  });
});

const PORT = process.env.PORT || 5000;

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  // Don't exit, just log the error
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  // Don't exit, just log the error
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down server gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down server gracefully...');
  process.exit(0);
});

// Function to start server on available port
function startServer(port) {
  return new Promise((resolve, reject) => {
    const server = app.listen(port, async () => {
      console.log(`🚀 Backend running on http://localhost:${port}`);
      console.log(`🔑 Gemini API Key configured: ${process.env.GEMINI_API_KEY ? 'Yes' : 'No'}`);
      console.log(`📋 Available endpoints:`);
      console.log(`  - GET  /api/health`);
      console.log(`  - POST /api/upload`);
      console.log(`  - GET  /api/test`);
      console.log(`  - GET  /api/agents`);
      console.log(`  - POST /api/generate-test-cases`);
      console.log(`\n✅ Server is ready to accept requests!`);
      
      // Start mock server for testing
      try {
        await startMockServer();
        console.log(`🎭 Mock server started for reliable testing`);
      } catch (error) {
        console.log(`⚠️  Mock server already running or failed to start: ${error.message}`);
      }
      
      resolve(server);
    });

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.log(`⚠️  Port ${port} is in use, trying port ${port + 1}...`);
        server.close();
        startServer(port + 1).then(resolve).catch(reject);
      } else {
        reject(error);
      }
    });
  });
}

// Start the server
(async () => {
  try {
    const server = await startServer(PORT);

    // Keep the process alive
    server.on('error', (error) => {
      console.error('❌ Server error:', error);
      if (error.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use. Please use a different port.`);
      }
    });

  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
})();
