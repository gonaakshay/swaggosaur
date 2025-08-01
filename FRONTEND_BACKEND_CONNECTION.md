# 🔗 Frontend-Backend Connection Guide

## 📍 **Connection Points Overview**

Your project uses **HTTP API calls** to connect the React frontend with the Node.js backend. Here's exactly where and how they connect:

## 🌐 **Connection Architecture**

```
┌─────────────────┐    HTTP Requests    ┌─────────────────┐
│   React Frontend │ ◄─────────────────► │  Node.js Backend │
│  (Port 3000)    │                     │  (Port 5000)    │
└─────────────────┘                     └─────────────────┘
```

## 🔌 **Connection Configuration**

### **Backend CORS Setup** (`backend/server.js`)
```javascript
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  credentials: true
}));
```

### **Frontend API Base URL** (`frontend/src/pages/Uploads.js`)
```javascript
// All API calls use this base URL
const API_BASE = "http://localhost:5000";
```

## 📡 **API Endpoints & Connections**

### **1. File Upload Connection**
**Frontend → Backend**
```javascript
// Frontend (Uploads.js:77)
const uploadRes = await axios.post("http://localhost:5000/api/upload", formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
  timeout: 30000
});
```

**Backend Route** (`backend/routes/agentRoutes.js:18`)
```javascript
router.post('/upload', upload.single("swagger"), async (req, res) => {
  // Process uploaded file
  // Parse Swagger/OpenAPI spec
  // Return endpoints and agent name
});
```

### **2. Test Case Generation Connection**
**Frontend → Backend**
```javascript
// Frontend (Uploads.js:133)
const testCasesRes = await axios.post("http://localhost:5000/api/generate-test-cases", {
  agentName: agentName,
  testType: "comprehensive"
}, { timeout: 60000 });
```

**Backend Route** (`backend/routes/agentRoutes.js:95`)
```javascript
router.post('/generate-test-cases', generateTestCases);
```

### **3. Test Execution Connection**
**Frontend → Backend**
```javascript
// Frontend (Uploads.js:183)
const testRes = await axios.get("http://localhost:5000/api/test");
```

**Backend Route** (`backend/routes/agentRoutes.js:67`)
```javascript
router.get('/test', async (req, res) => {
  // Run tests against endpoints
  // Return test results
});
```

### **4. Health Check Connection**
**Frontend → Backend**
```javascript
// Used for checking if backend is running
const healthRes = await axios.get("http://localhost:5000/api/health");
```

**Backend Route** (`backend/server.js:25`)
```javascript
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "Swagosaur backend is running" });
});
```

## 🔄 **Data Flow Examples**

### **File Upload Flow**
```
1. User selects file in React frontend
2. Frontend creates FormData with file
3. Frontend sends POST to http://localhost:5000/api/upload
4. Backend receives file via multer middleware
5. Backend parses Swagger/OpenAPI spec
6. Backend saves file to /swagger directory
7. Backend returns endpoints and agent name
8. Frontend receives response and updates state
```

### **Test Generation Flow**
```
1. User clicks "Generate Test Cases" in frontend
2. Frontend sends POST to http://localhost:5000/api/generate-test-cases
3. Backend receives agent name and test type
4. Backend finds Swagger file by agent name
5. Backend calls AI service (OpenRouter/Gemini) or uses fallback
6. Backend returns generated test cases
7. Frontend displays test cases to user
```

### **Test Execution Flow**
```
1. User clicks "Run All Tests" in frontend
2. Frontend sends GET to http://localhost:5000/api/test
3. Backend retrieves stored endpoints
4. Backend executes tests against mock server
5. Backend returns test results with pass/fail status
6. Frontend displays results with statistics
```

## 🛠 **Connection Technologies**

### **Frontend (React)**
- **Axios**: HTTP client for API calls
- **FormData**: For file uploads
- **Async/Await**: For handling API responses

### **Backend (Node.js/Express)**
- **Express.js**: Web framework
- **CORS**: Cross-origin resource sharing
- **Multer**: File upload middleware
- **Axios**: For calling external APIs (OpenRouter/Gemini)

## 📊 **Error Handling & Connection Issues**

### **Frontend Error Handling**
```javascript
// Uploads.js:95-115
catch (error) {
  if (error.response?.status === 404) {
    setError("Server not found. Please check if backend is running.");
  } else if (error.response?.status === 500) {
    setError("Server error. Please check backend logs.");
  } else if (error.code === 'ECONNABORTED') {
    setError("Request timeout. Please try again.");
  } else if (error.code === 'ERR_NETWORK') {
    setError("Network error. Please check your connection.");
  }
}
```

### **Backend Error Handling**
```javascript
// agentRoutes.js:50-60
catch (error) {
  console.error("Upload error:", error);
  res.status(500).json({ 
    error: "Failed to parse Swagger file", 
    details: error.message 
  });
}
```

## 🔧 **Port Configuration**

### **Default Ports**
- **Frontend**: `http://localhost:3000` (React development server)
- **Backend**: `http://localhost:5000` (Express server)
- **Mock Server**: `http://localhost:5001` (for testing)

### **Environment Variables**
```javascript
// backend/server.js
const PORT = process.env.PORT || 5000;
```

## 🚀 **Starting the Connection**

### **1. Start Backend**
```bash
cd backend
node server.js
# Backend runs on http://localhost:5000
```

### **2. Start Frontend**
```bash
cd frontend
npm start
# Frontend runs on http://localhost:3000
```

### **3. Verify Connection**
- Backend health check: `http://localhost:5000/api/health`
- Frontend should automatically connect to backend
- Check browser console for connection logs

## 🔍 **Debugging Connection Issues**

### **Common Issues**
1. **CORS Errors**: Backend CORS not configured properly
2. **Port Conflicts**: Another service using port 5000
3. **Network Errors**: Backend not running
4. **Timeout Errors**: API calls taking too long

### **Debugging Steps**
1. Check if backend is running: `http://localhost:5000/api/health`
2. Check browser console for error messages
3. Check backend console for error logs
4. Verify ports are not in use by other services

## 🎯 **Key Connection Files**

### **Frontend Files**
- `frontend/src/pages/Uploads.js` - Main API calls
- `frontend/src/App.js` - App routing

### **Backend Files**
- `backend/server.js` - Main server setup
- `backend/routes/agentRoutes.js` - API routes
- `backend/controllers/` - Business logic

## 💡 **Connection Best Practices**

1. **Error Handling**: Always handle API errors gracefully
2. **Timeouts**: Set appropriate timeouts for API calls
3. **Loading States**: Show loading indicators during API calls
4. **Validation**: Validate data before sending to backend
5. **Logging**: Log API calls for debugging

## 🎉 **Summary**

Your frontend and backend connect through **HTTP API calls** using:
- **Base URL**: `http://localhost:5000`
- **Protocol**: HTTP/HTTPS
- **Method**: RESTful API (GET, POST)
- **Data Format**: JSON, FormData
- **Error Handling**: Comprehensive error catching

The connection is **robust, well-documented, and handles errors gracefully**! 🚀 