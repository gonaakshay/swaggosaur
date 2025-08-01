# 🔧 Troubleshooting Guide - Upload Issues

## 🚨 Current Issue: "Error during upload. Please try again."

### ✅ Backend Status: WORKING
- ✅ Server running on http://localhost:5000
- ✅ Health check endpoint responding
- ✅ File upload endpoint working
- ✅ Test case generation working
- ✅ CORS configured correctly

### 🔍 Frontend Debugging Steps

#### Step 1: Check Browser Console
1. Open your browser (Chrome)
2. Go to http://localhost:3000/uploads
3. Press **F12** to open Developer Tools
4. Click on the **Console** tab
5. Try uploading a file
6. Look for any error messages in red

#### Step 2: Check Network Tab
1. In Developer Tools, click on the **Network** tab
2. Try uploading a file
3. Look for the request to `/api/upload`
4. Check if it shows:
   - ✅ Status: 200 (Success)
   - ❌ Status: 404, 500, or other error

#### Step 3: Verify File Format
Make sure your file is:
- ✅ `.yaml` or `.yml` format
- ✅ Valid OpenAPI/Swagger specification
- ✅ Not corrupted or empty

### 🧪 Test Files Available

Use these files to test:

1. **`test-api.yaml`** - Complete working API specification
2. **`test-api.json`** - Same API in JSON format
3. **`sample-swagger.yaml`** - Original sample file

### 🔧 Manual Testing

#### Test 1: Backend Health Check
```bash
curl http://localhost:5000/api/health
```
Expected: `{"status":"OK","message":"Swagosaur backend is running"}`

#### Test 2: Upload Test
```bash
cd backend
node test-endpoint.js
```
Expected: Upload successful with 7 endpoints found

### 🚀 Quick Fix Steps

#### Step 1: Restart Both Servers
```bash
# Terminal 1 - Backend
cd backend
node server.js

# Terminal 2 - Frontend  
cd frontend
npm start
```

#### Step 2: Clear Browser Cache
1. Press **Ctrl+Shift+Delete**
2. Clear browsing data
3. Refresh the page

#### Step 3: Try Different Browser
- Test in Chrome, Firefox, or Edge
- Check if issue persists

#### Step 4: Check File Size
- Ensure file is not too large (>10MB)
- Try with smaller test file first

### 🎯 Expected Behavior

When you upload `test-api.yaml`, you should see:

1. **✅ File uploaded successfully**
2. **✅ 7 endpoints extracted**
3. **✅ Test cases generated automatically**
4. **✅ "Run All Tests" button appears**

### 🚨 Common Error Messages

#### "Network error"
- Check if backend is running on port 5000
- Check internet connection
- Try restarting backend

#### "Server not found"
- Backend not running
- Wrong port configuration
- Firewall blocking connection

#### "Request timeout"
- File too large
- Server overloaded
- Network issues

#### "Failed to parse Swagger file"
- Invalid YAML/JSON format
- Missing required OpenAPI fields
- File corrupted

### 🔍 Debug Information

The updated frontend now includes:
- ✅ Console logging for debugging
- ✅ Detailed error messages
- ✅ Network request monitoring
- ✅ Timeout handling

### 📞 Getting Help

If the issue persists:

1. **Check browser console** for detailed error messages
2. **Verify both servers** are running
3. **Test with provided files** first
4. **Check network connectivity**

### 🎉 Success Indicators

You'll know it's working when you see:
- ✅ File uploads without errors
- ✅ Endpoints extracted and displayed
- ✅ Test cases generated automatically
- ✅ "Run All Tests" button functional
- ✅ Copy/Download buttons working

The system is fully functional - we just need to identify the specific issue! 🔍 