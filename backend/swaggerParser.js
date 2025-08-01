const SwaggerParser = require("@apidevtools/swagger-parser");

/**
 * Parses and validates the uploaded Swagger (OpenAPI) file.
 * @param {string} filePath - Path to the uploaded YAML or JSON file.
 * @returns {Promise<Array>} Array of endpoints with method and path
 */
async function parseSwagger(filePath) {
  try {
    const api = await SwaggerParser.validate(filePath);
    const endpoints = [];

    // Extract endpoints from the parsed API
    for (const path in api.paths) {
      const pathObj = api.paths[path];
      
      // Get all HTTP methods for this path
      const methods = Object.keys(pathObj).filter(key => 
        ['get', 'post', 'put', 'delete', 'patch', 'head', 'options'].includes(key.toLowerCase())
      );

      for (const method of methods) {
        endpoints.push({
          path: path,
          method: method.toUpperCase(),
          summary: pathObj[method]?.summary || `${method.toUpperCase()} ${path}`,
          description: pathObj[method]?.description || ''
        });
      }
    }

    return endpoints;
  } catch (error) {
    console.error("Error parsing Swagger file:", error);
    throw new Error(`Failed to parse Swagger file: ${error.message}`);
  }
}

module.exports = { parseSwagger };
