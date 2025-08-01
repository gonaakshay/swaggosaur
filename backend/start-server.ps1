# PowerShell script to start the Swagosaur backend server
Write-Host "🚀 Starting Swagosaur Backend..." -ForegroundColor Green
Write-Host ""

# Kill any existing Node.js processes
Write-Host "🔄 Stopping existing Node.js processes..." -ForegroundColor Yellow
try {
    Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
    Write-Host "✅ Stopped existing processes" -ForegroundColor Green
} catch {
    Write-Host "ℹ️  No existing processes found" -ForegroundColor Blue
}

# Wait a moment
Start-Sleep -Seconds 2

# Start the server
Write-Host "🔧 Starting server..." -ForegroundColor Yellow
Write-Host ""

try {
    # Start the server and keep it running
    $process = Start-Process -FilePath "node" -ArgumentList "server.js" -NoNewWindow -PassThru
    
    Write-Host "✅ Server started with PID: $($process.Id)" -ForegroundColor Green
    Write-Host "📍 Server should be running on http://localhost:5000" -ForegroundColor Cyan
    Write-Host "📍 Mock server should be running on http://localhost:5001" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
    
    # Wait for the process
    $process.WaitForExit()
    
} catch {
    Write-Host "❌ Failed to start server: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "Server stopped." -ForegroundColor Yellow 