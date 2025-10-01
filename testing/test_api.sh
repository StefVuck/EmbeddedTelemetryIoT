#!/bin/bash
# test_api.sh - Test script for Data Logger API

# Configuration
API_BASE="http://localhost:8000"
TEST_SENSOR="apiTest"

# Text colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo "Testing Data Logger API at ${API_BASE}"
echo "----------------------------------------"

# Function to print section headers
print_header() {
    echo -e "\n${BLUE}$1${NC}"
    echo "----------------------------------------"
}

# Function to make API calls and format output
call_api() {
    echo -e "${GREEN}$1${NC}"
    echo "> $2"
    eval "$2"
    echo ""
    echo "----------------------------------------"
}

# Test health endpoint
print_header "1. Testing Health Endpoint"
call_api "GET /health" "curl -s ${API_BASE}/health"

# Test devices listing
print_header "2. Testing Devices Listing"
call_api "GET /devices" "curl -s ${API_BASE}/devices"

# Submit test data
print_header "3. Submitting Test Data"
call_api "POST /data/${TEST_SENSOR}" "curl -s -X POST ${API_BASE}/data/${TEST_SENSOR} \
    -H 'Content-Type: application/json' \
    -d '{\"device_id\": \"${TEST_SENSOR}\", \"measurements\": {\"temperature\": 23.5, \"humidity\": 45.2}}'"

# Get latest reading
print_header "4. Getting Latest Reading"
call_api "GET /data/${TEST_SENSOR}" "curl -s ${API_BASE}/data/${TEST_SENSOR}"

# Get multiple readings
print_header "5. Getting Last 10 Readings"
call_api "GET /data/${TEST_SENSOR}?limit=10" "curl -s ${API_BASE}/data/${TEST_SENSOR}?limit=10"

# Check access logs
print_header "6. Checking Access Logs"
call_api "GET /logs" "curl -s ${API_BASE}/logs?limit=5"

# Get statistics
print_header "7. Checking Statistics"
call_api "GET /stats" "curl -s ${API_BASE}/stats"

echo -e "\nAPI Testing Complete!"
