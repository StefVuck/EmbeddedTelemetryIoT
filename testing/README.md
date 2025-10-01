# Testing Scripts

Scripts for testing the telemetry system.

## Files

### `simulate_arduino.py`
Python script that simulates Arduino telemetry data by sending HTTP POST requests to the API.

**Usage**:
```bash
# Edit API_URL in the script first
python3 simulate_arduino.py
```

Generates realistic racing telemetry data every 2 seconds and posts to the server.

### `test_api.sh` (Linux/Mac)
Bash script to test API endpoints.

**Usage**:
```bash
chmod +x test_api.sh
./test_api.sh
```

### `test_api.ps1` (Windows)
PowerShell script to test API endpoints.

**Usage**:
```powershell
./test_api.ps1
```

## Testing Workflow

1. Start the server (locally or on VM):
   ```bash
   docker-compose up -d
   ```

2. Run simulator:
   ```bash
   python3 simulate_arduino.py
   ```

3. Check API health:
   ```bash
   curl http://localhost:8000/health
   ```

4. View data:
   ```bash
   curl http://localhost:8000/data/arduino-001?limit=5
   ```

5. Access dashboard:
   ```
   http://localhost:3000  (or VM IP)
   ```
