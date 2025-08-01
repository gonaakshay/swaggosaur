// backend/routes/agentRoutes.js
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();

const { testAgent, getAgents } = require('../controllers/agentController');
const { generateTestCases, generateSpecificTestCases } = require('../controllers/openRouterController');
const { parseSwagger } = require('../swaggerParser');

// Configure multer for file uploads
const upload = multer({ dest: "uploads/" });

// Global variable to store endpoints
let endpoints = [];

// Upload endpoint
router.post('/upload', upload.single("swagger"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const filePath = path.join(__dirname, '..', req.file.path);
    console.log("Processing file:", filePath);
    console.log("File details:", {
      originalname: req.file.originalname,
      size: req.file.size,
      mimetype: req.file.mimetype
    });
    
    // Parse the uploaded file
    const parsedEndpoints = await parseSwagger(filePath);
    endpoints = parsedEndpoints;
    
    // Save the file to swagger directory for test generation
    const swaggerDir = path.join(__dirname, '../swagger');
    if (!fs.existsSync(swaggerDir)) {
      fs.mkdirSync(swaggerDir, { recursive: true });
    }
    
    // Generate a clean filename from the original
    const originalName = req.file.originalname;
    const cleanName = originalName.replace(/[^a-zA-Z0-9.-]/g, '_');
    const swaggerPath = path.join(swaggerDir, cleanName);
    
    // Copy the file to swagger directory
    fs.copyFileSync(filePath, swaggerPath);
    
    // Clean up the temporary upload file
    fs.unlinkSync(filePath);
    
    console.log("File saved to:", swaggerPath);
    console.log("Extracted endpoints:", endpoints.length);
    
    res.json({ 
      endpoints,
      agentName: cleanName.replace(/\.(yaml|yml|json)$/i, ''),
      message: "File uploaded and processed successfully"
    });
  } catch (error) {
    console.error("Upload error:", error);
    res.status(500).json({ 
      error: "Failed to parse Swagger file", 
      details: error.message 
    });
  }
});

// Test endpoints
router.get('/test', async (req, res) => {
  try {
    if (!endpoints || endpoints.length === 0) {
      return res.status(400).json({ 
        error: "No endpoints available. Please upload a Swagger file first." 
      });
    }

    console.log("Testing endpoints:", endpoints.length);
    const { runTests } = require('../testRunner');
    const results = await runTests(endpoints);
    res.json({ results });
  } catch (error) {
    console.error("Test error:", error);
    res.status(500).json({ 
      error: "Failed to test endpoints", 
      details: error.message 
    });
  }
});

// Agent routes
router.get('/agents', getAgents);
router.post('/test-agent', testAgent);

// Test generation routes
router.post('/generate-test-cases', generateTestCases);
router.post('/generate-specific-test-cases', generateSpecificTestCases);

module.exports = router;
