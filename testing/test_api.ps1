# test_api.ps1 - PowerShell Test script for Data Logger API

# Configuration
$ApiBase = "http://localhost:8000"
$TestSensor = "apiTest"

# Function to print section headers
function Write-Header {
    param([string]$text)
    Write-Host "`n$text" -ForegroundColor Blue
    Write-Host "----------------------------------------"
}

# Function to make API calls and format output
function Invoke-ApiCall {
    param(
        [string]$description,
        [string]$method,
        [string]$endpoint,
        [object]$body = $null
    )
    
    Write-Host "`n$description" -ForegroundColor Green
    $url = "$ApiBase$endpoint"
    Write-Host "> $method $url"
    
    $params = @{
        Method = $method
        Uri = $url
        ContentType = 'application/json'
    }
    
    if ($body) {
        $params.Body = ($body | ConvertTo-Json)
    }
    
    try {
        $response = Invoke-RestMethod @params
        $response | ConvertTo-Json -Depth 10
    }
    catch {
        Write-Host "Error: $_" -ForegroundColor Red
    }
    Write-Host "----------------------------------------"
}

Write-Host "Testing Data Logger API at $ApiBase"
Write-Host "----------------------------------------"

# Test health endpoint
Write-Header "1. Testing Health Endpoint"
Invoke-ApiCall "GET /health" "GET" "/health"

# Test devices listing
Write-Header "2. Testing Devices Listing"
Invoke-ApiCall "GET /devices" "GET" "/devices"

# Submit test data
Write-Header "3. Submitting Test Data"
$testData = @{
    device_id = $TestSensor
    measurements = @{
        temperature = 23.5
        humidity = 45.2
    }
}
Invoke-ApiCall "POST /data/$TestSensor" "POST" "/data/$TestSensor" $testData

# Get latest reading
Write-Header "4. Getting Latest Reading"
Invoke-ApiCall "GET /data/$TestSensor" "GET" "/data/$TestSensor"

# Get multiple readings
Write-Header "5. Getting Last 10 Readings"
Invoke-ApiCall "GET /data/$TestSensor?limit=10" "GET" "/data/$TestSensor?limit=10"

# Check access logs
Write-Header "6. Checking Access Logs"
Invoke-ApiCall "GET /logs" "GET" "/logs?limit=5"

# Get statistics
Write-Header "7. Checking Statistics"
Invoke-ApiCall "GET /stats" "GET" "/stats"

Write-Host "`nAPI Testing Complete!" -ForegroundColor Green
