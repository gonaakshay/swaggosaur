# 🚀 Quick Start Guide - Gemini Test Case Generator

## 📁 Files Available for Download

You now have these test files ready to download and use:

1. **`test-api.yaml`** - YAML format test API specification
2. **`test-api.json`** - JSON format test API specification  
3. **`sample-swagger.yaml`** - Original sample file
4. **`sample-swagger.json`** - Original sample file

## 🔧 Starting the Application

### Step 1: Start Backend Server
```bash
cd backend
node server.js
```
You should see: `Backend running on http://localhost:5000`

### Step 2: Start Frontend Application
```bash
cd frontend
npm start
```
You should see: `Local: http://localhost:3000`

## 🧪 Testing the System

### 1. Download Test Files
- Download `test-api.yaml` or `test-api.json` from your project folder
- These files contain a complete API specification with:
  - User management endpoints (`/users`, `/users/{id}`)
  - Authentication endpoint (`/auth/login`)
  - Product management endpoint (`/products`)

### 2. Upload and Test
1. Open your browser and go to `http://localhost:3000`
2. Go to the **Uploads** page
3. Upload the `test-api.yaml` file
4. Go to the **Test Agent** page
5. Click the **"🧪 AI Test Generation"** tab
6. Select your uploaded agent from the dropdown
7. Click **"Generate Comprehensive Tests"**

### 3. Expected Results
You should see comprehensive test cases generated for:
- **GET /users** - Get all users
- **POST /users** - Create new user
- **GET /users/{id}** - Get user by ID
- **PUT /users/{id}** - Update user
- **DELETE /users/{id}** - Delete user
- **POST /auth/login** - User authentication
- **GET /products** - Get all products

## 📝 Sample Test Case Output

The system will generate test cases like this:

```markdown
# Test Cases for test-api - comprehensive Testing

## 1. /users - GET

**Description:** Test the GET endpoint for /users

### Test Case: GET__users
- **URL:** `/users`
- **Method:** `GET`
- **Headers:** `Content-Type: application/json`
- **Expected Status Code:** `200`
- **Expected Response:** JSON response

### Test Scenarios:
1. **Positive Test:** Valid request with proper data
2. **Negative Test:** Invalid request data
3. **Edge Case:** Boundary values and limits
4. **Error Handling:** Invalid parameters or missing data
```

## 🎯 Features to Test

### ✅ Comprehensive Test Generation
- Select "Comprehensive" test type
- Generate tests for all endpoints at once

### ✅ Specific Test Generation
- Enter endpoint: `/users/{id}`
- Select method: `GET`
- Add scenario: "authentication"
- Generate targeted tests

### ✅ Export Options
- **Copy to Clipboard**: Click "📋 Copy" button
- **Download**: Click "💾 Download" button

## 🔍 Troubleshooting

### Issue: "Cannot find module"
**Solution**: Make sure you're in the correct directory:
```bash
cd C:\Users\aksha\Desktop\AIdup\backend
node server.js
```

### Issue: "No agents found"
**Solution**: 
1. Upload a Swagger file first
2. Make sure the file is in valid YAML/JSON format
3. Check that the file contains proper OpenAPI specification

### Issue: "Network error"
**Solution**:
1. Ensure both servers are running
2. Check that backend is on port 5000
3. Check that frontend is on port 3000

## 🎉 Success Indicators

✅ **Backend running**: `Backend running on http://localhost:5000`  
✅ **Frontend running**: `Local: http://localhost:3000`  
✅ **File uploaded**: Agent appears in dropdown  
✅ **Test cases generated**: Formatted test cases displayed  
✅ **Export working**: Copy/download buttons functional  

## 📞 Need Help?

If you encounter any issues:
1. Check the browser console for errors
2. Verify both servers are running
3. Ensure your Swagger file is valid
4. The fallback system ensures you always get test cases

**You're all set to test the Gemini integration!** 🚀 