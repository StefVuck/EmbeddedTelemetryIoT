from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse, RedirectResponse
from pydantic import BaseModel
from datetime import datetime
import uvicorn
import sqlite3
import json
from typing import Dict, List, Optional
import threading
import time
from contextlib import contextmanager


# Data models
class LoggerData(BaseModel):
    device_id: str
    timestamp: Optional[datetime] = None
    measurements: Dict


# Add this new class after the LoggerData class
class APIHelp:
    @staticmethod
    def get_help_data():
        return {
            "description": "Data Logger API Documentation",
            "version": "1.0",
            "endpoints": {
                "GET /help": {
                    "description": "Show this help documentation",
                    "parameters": None,
                    "example": "GET /help"
                },
                "POST /data/{device_id}": {
                    "description": "Submit new measurements from a device",
                    "parameters": {
                        "device_id": "string (in URL path)",
                        "body": {
                            "timestamp": "datetime (optional)",
                            "measurements": "object with key-value pairs"
                        }
                    },
                    "example": """
                        POST /data/sensor1
                        {
                            "device_id": "sensor1",
                            "measurements": {
                                "temperature": 23.5,
                                "humidity": 45.2
                            }
                        }
                    """
                },
                "GET /data/{device_id}": {
                    "description": "Retrieve latest measurements for a device",
                    "parameters": {
                        "device_id": "string (in URL path)",
                        "limit": "integer (query parameter, default=1)"
                    },
                    "examples": [
                        "GET /data/sensor1",
                        "GET /data/sensor1?limit=10"
                    ]
                },
                "GET /devices": {
                    "description": "List all registered device IDs",
                    "parameters": None,
                    "example": "GET /devices"
                },
                "GET /logs": {
                    "description": "View access logs",
                    "parameters": {
                        "limit": "integer (query parameter, default=100)"
                    },
                    "example": "GET /logs?limit=50"
                },
                "GET /health": {
                    "description": "Check server status",
                    "parameters": None,
                    "example": "GET /health"
                }
            },
            "common_queries": [
                {
                    "task": "Get last 24 hours of readings from a device",
                    "description": "Fetch recent historical data",
                    "endpoint": "GET /data/{device_id}?limit=1440",
                    "notes": "Assumes 1-minute logging intervals. Adjust limit based on your logging frequency."
                },
                {
                    "task": "Monitor access patterns",
                    "description": "View recent API usage",
                    "endpoint": "GET /logs?limit=100",
                    "notes": "Shows who accessed what data and when"
                },
                {
                    "task": "Check active devices",
                    "description": "List all devices that have ever sent data",
                    "endpoint": "GET /devices",
                    "notes": "Use this to discover available device IDs"
                }
            ],
            "example_data_format": {
                "device_id": "sensor1",
                "timestamp": "2024-03-06T12:00:00Z",  # Optional, server will use current time if omitted
                "measurements": {
                    "temperature": 23.5,
                    "humidity": 45.2,
                    "pressure": 1013.2
                }
            },
            "curl_examples": [
                {
                    "description": "Submit new data",
                    "command": """curl -X POST "http://your-server:8000/data/sensor1" \\
                        -H "Content-Type: application/json" \\
                        -d '{"measurements": {"temperature": 23.5}}'"""
                },
                {
                    "description": "Get latest reading",
                    "command": 'curl "http://your-server:8000/data/sensor1"'
                },
                {
                    "description": "Get last 10 readings",
                    "command": 'curl "http://your-server:8000/data/sensor1?limit=10"'
                }
            ]
        }


# Database management
class DatabaseManager:
    def __init__(self, db_path="logger_data.db"):
        self.db_path = db_path
        self.init_db()

    @contextmanager
    def get_db(self):
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        try:
            yield conn
        finally:
            conn.close()

    def init_db(self):
        with self.get_db() as conn:
            # Create tables
            conn.execute('''
                CREATE TABLE IF NOT EXISTS measurements (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    device_id TEXT NOT NULL,
                    timestamp DATETIME NOT NULL,
                    data JSON NOT NULL
                )
            ''')
            
            conn.execute('''
                CREATE TABLE IF NOT EXISTS access_log (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    timestamp DATETIME NOT NULL,
                    ip_address TEXT,
                    endpoint TEXT NOT NULL,
                    method TEXT NOT NULL,
                    device_id TEXT,
                    status_code INTEGER
                )
            ''')
            
            # Create indexes
            conn.execute('''
                CREATE INDEX IF NOT EXISTS idx_measurements_device_time 
                ON measurements(device_id, timestamp)
            ''')
            conn.commit()

    def store_data(self, device_id: str, timestamp: datetime, measurements: dict):
        with self.get_db() as conn:
            conn.execute('''
                INSERT INTO measurements (device_id, timestamp, data)
                VALUES (?, ?, ?)
            ''', (device_id, timestamp, json.dumps(measurements)))
            conn.commit()

    def get_latest_data(self, device_id: str, limit: int = 1):
        with self.get_db() as conn:
            cursor = conn.execute('''
                SELECT timestamp, data
                FROM measurements
                WHERE device_id = ?
                ORDER BY timestamp DESC
                LIMIT ?
            ''', (device_id, limit))
            rows = cursor.fetchall()
            return [
                {
                    "timestamp": row["timestamp"],
                    "measurements": json.loads(row["data"])
                }
                for row in rows
            ]

    def get_devices(self):
        with self.get_db() as conn:
            cursor = conn.execute('''
                SELECT DISTINCT device_id
                FROM measurements
            ''')
            return [row[0] for row in cursor.fetchall()]

    def log_access(self, ip_address: str, endpoint: str, method: str, 
                   device_id: Optional[str], status_code: int):
        with self.get_db() as conn:
            conn.execute('''
                INSERT INTO access_log 
                (timestamp, ip_address, endpoint, method, device_id, status_code)
                VALUES (?, ?, ?, ?, ?, ?)
            ''', (datetime.utcnow(), ip_address, endpoint, method, device_id, status_code))
            conn.commit()

    def get_data_statistics(self):
        """Get basic statistics about the stored data."""
        with self.get_db() as conn:
            stats = {}

            # Get total number of records
            cursor = conn.execute("SELECT COUNT(*) FROM measurements")
            stats["total_measurements"] = cursor.fetchone()[0]

            # Get number of unique devices
            cursor = conn.execute("SELECT COUNT(DISTINCT device_id) FROM measurements")
            stats["unique_devices"] = cursor.fetchone()[0]
            
            # Get earliest and latest measurements
            cursor = conn.execute("""
                SELECT 
                    MIN(timestamp) as earliest,
                    MAX(timestamp) as latest
                FROM measurements
            """)
            row = cursor.fetchone()
            stats["date_range"] = {
                "earliest": row[0],
                "latest": row[1]
            }

            return stats


app = FastAPI(
    title="Data Logger API",
    description="API for logging and retrieving sensor data",
    version="1.0.0"
)
db = DatabaseManager()


@app.get("/", response_class=HTMLResponse)
async def root():
    """Landing page with basic server information and links."""
    return """
    <!DOCTYPE html>
    <html>
        <head>
            <title>Data Logger API</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    max-width: 800px;
                    margin: 40px auto;
                    padding: 20px;
                    line-height: 1.6;
                }
                .endpoints {
                    background: #f5f5f5;
                    padding: 20px;
                    border-radius: 5px;
                }
                .endpoint {
                    margin: 10px 0;
                }
                .method {
                    display: inline-block;
                    padding: 2px 6px;
                    border-radius: 3px;
                    font-size: 0.9em;
                    margin-right: 8px;
                }
                .get { background: #61affe; color: white; }
                .post { background: #49cc90; color: white; }
            </style>
        </head>
        <body>
            <h1>Data Logger API</h1>
            <p>Welcome to the Data Logger API server. This service handles data logging and retrieval for sensor devices.</p>
            
            <h2>Quick Links</h2>
            <div class="endpoints">
                <div class="endpoint">
                    <span class="method get">GET</span>
                    <a href="/help">/help</a> - View complete API documentation
                </div>
                <div class="endpoint">
                    <span class="method get">GET</span>
                    <a href="/stats">/stats</a> - View current database statistics
                </div>
                <div class="endpoint">
                    <span class="method get">GET</span>
                    <a href="/devices">/devices</a> - List all registered devices
                </div>
                <div class="endpoint">
                    <span class="method get">GET</span>
                    <a href="/logs">/logs</a> - View recent access logs
                </div>
            </div>

            <h2>Getting Started</h2>
            <p>To submit data from a device, send a POST request to <code>/data/{device_id}</code> with your measurements:</p>
            <pre>
POST /data/sensor1
{
    "measurements": {
        "temperature": 23.5,
        "humidity": 45.2
    }
}
            </pre>

            <h2>Recent Activity</h2>
            <p>Visit <a href="/stats">/stats</a> to see current database statistics and <a href="/logs">/logs</a> to view recent API usage.</p>

            <h2>Need Help?</h2>
            <p>Check out these resources:</p>
            <ul>
                <li><a href="/help">/help</a> - Complete API documentation</li>
                <li><a href="/help/curl">/help/curl</a> - Command-line examples</li>
                <li><a href="/help/queries">/help/queries</a> - Common query patterns</li>
            </ul>
        </body>
    </html>
    """

# Add a favicon endpoint to prevent 404s
@app.get('/favicon.ico')
async def favicon():
    return RedirectResponse(url='https://fastapi.tiangolo.com/img/favicon.png')

@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)

    # Extract device_id from path if present
    path_parts = request.url.path.split("/")
    device_id = path_parts[2] if len(path_parts) > 2 and path_parts[1] == "data" else None

    # Log the request
    db.log_access(
        ip_address=request.client.host,
        endpoint=request.url.path,
        method=request.method,
        device_id=device_id,
        status_code=response.status_code
    )

    return response


# Endpoint for data loggers to submit data
@app.post("/data/{device_id}")
async def submit_data(device_id: str, data: LoggerData):
    timestamp = data.timestamp or datetime.utcnow()
    db.store_data(device_id, timestamp, data.measurements)
    return {"status": "success", "device_id": device_id}


# Endpoint for clients to get latest data
@app.get("/data/{device_id}")
async def get_data(device_id: str, limit: int = 1):
    data = db.get_latest_data(device_id, limit)
    if not data:
        raise HTTPException(status_code=404, detail="Device not found")
    return data


# Endpoint to list all devices
@app.get("/devices")
async def get_devices():
    return db.get_devices()


# Endpoint to get access logs
@app.get("/logs")
async def get_logs(limit: int = 100):
    with db.get_db() as conn:
        cursor = conn.execute('''
            SELECT timestamp, ip_address, endpoint, method, device_id, status_code
            FROM access_log
            ORDER BY timestamp DESC
            LIMIT ?
        ''', (limit,))
        return [dict(row) for row in cursor.fetchall()]


@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow()}


@app.get("/help")
async def get_help():
    """Provide comprehensive API documentation and usage examples."""
    return APIHelp.get_help_data()


@app.get("/help/curl")
async def get_curl_examples():
    """Show only curl examples for quick reference."""
    return APIHelp.get_help_data()["curl_examples"]


@app.get("/help/queries")
async def get_common_queries():
    """Show common query patterns and their usage."""
    return APIHelp.get_help_data()["common_queries"]



# Add a statistics endpoint
@app.get("/stats")
async def get_statistics():
    """Get current statistics about the stored data."""
    return db.get_data_statistics()




if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
