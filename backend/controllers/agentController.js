// backend/controllers/agentController.js
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');

const getAgents = (req, res) => {
  try {
    const swaggerDir = path.join(__dirname, '../swagger');
    
    if (!fs.existsSync(swaggerDir)) {
      return res.status(200).json({ agents: [] });
    }

    const files = fs.readdirSync(swaggerDir);
    const agents = files
      .filter(file => file.endsWith('.yaml') || file.endsWith('.yml'))
      .map(file => ({
        name: path.basename(file, path.extname(file)),
        filename: file,
        path: `/swagger/${file}`
      }));

    res.status(200).json({ agents });
  } catch (error) {
    console.error('Error getting agents:', error);
    res.status(500).json({ error: 'Failed to get agents', details: error.message });
  }
};

const testAgent = (req, res) => {
  const { agentName, method, endpoint, requestBody } = req.body;

  const swaggerPath = path.join(__dirname, `../swagger/${agentName}.yaml`);

  // Check if Swagger file exists
  if (!fs.existsSync(swaggerPath)) {
    return res.status(404).json({ error: 'Swagger spec not found for this agent.' });
  }

  // Run Dredd to test API spec
  const command = `dredd ${swaggerPath} http://localhost:3000 --method=${method} --dry-run`;

  exec(command, (error, stdout, stderr) => {
    if (error) {
      return res.status(500).json({ error: 'Error running Dredd', details: stderr });
    }
    return res.status(200).json({ output: stdout });
  });
};

module.exports = { testAgent, getAgents };
