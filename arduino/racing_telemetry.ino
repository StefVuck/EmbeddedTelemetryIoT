/*
 * Racing Telemetry System - Arduino MKR NB 1500
 * UGRacing Formula Student
 *
 * Hardware:
 * - Arduino MKR NB 1500
 * - MCP2515 CAN Controller (SPI)
 * - MCP2551 CAN Transceiver
 * - NB-IoT SIM card
 *
 * Connections:
 * MCP2515 -> Arduino MKR NB 1500
 * VCC     -> VCC (3.3V)
 * GND     -> GND
 * CS      -> Pin 7
 * SO/MISO -> Pin 10
 * SI/MOSI -> Pin 8
 * SCK     -> Pin 9
 * INT     -> Pin 2 (optional)
 *
 * Required Libraries:
 * - MKRNB (built-in)
 * - ArduinoHttpClient
 * - mcp_can by coryjfowler
 * - ArduinoJson
 */

#include <MKRNB.h>
#include <ArduinoHttpClient.h>
#include <mcp_can.h>
#include <SPI.h>
#include <ArduinoJson.h>

// Network Configuration
const char PINNUMBER[] = "";
const char APN[] = "your-apn-here";

// Server Configuration
const char SERVER_ADDRESS[] = "your-server-ip";
const int SERVER_PORT = 8000;
const char API_PATH[] = "/data/arduino-001";

// CAN Configuration
#define CAN_CS_PIN 7
#define CAN_INT_PIN 2
#define CAN_SPEED CAN_500KBPS

// Timing Configuration
#define SEND_INTERVAL 5000
#define CAN_READ_INTERVAL 100

// CAN Message IDs - UPDATE THESE TO MATCH THE VEHICLE
#define CAN_ID_BATTERY_VOLTAGE  0x100
#define CAN_ID_BATTERY_CURRENT  0x101
#define CAN_ID_BATTERY_SOC      0x102
#define CAN_ID_CELL_TEMP_MAX    0x103
#define CAN_ID_CELL_TEMP_MIN    0x104
#define CAN_ID_CELL_TEMP_AVG    0x105
#define CAN_ID_MOTOR_RPM        0x200
#define CAN_ID_MOTOR_TEMP       0x201
#define CAN_ID_MOTOR_TORQUE     0x202
#define CAN_ID_GPS_LAT          0x300
#define CAN_ID_GPS_LON          0x301

NBClient nbClient;
GPRS gprs;
NB nbAccess;
HttpClient http(nbClient, SERVER_ADDRESS, SERVER_PORT);
MCP_CAN CAN(CAN_CS_PIN);

struct TelemetryData {
  float voltage = 0.0;
  float current = 0.0;
  float soc_percentage = 0.0;
  float cell_temp_max = 0.0;
  float cell_temp_min = 0.0;
  float cell_temp_avg = 0.0;
  float motor_rpm = 0.0;
  float motor_temperature = 0.0;
  float motor_torque = 0.0;
  float motor_power = 0.0;
  float latitude = 0.0;
  float longitude = 0.0;
} telemetry;

unsigned long lastSendTime = 0;
unsigned long lastCANReadTime = 0;

void setup() {
  Serial.begin(115200);
  while (!Serial && millis() < 5000);

  Serial.println("========================================");
  Serial.println("Racing Telemetry System Starting...");
  Serial.println("========================================");

  Serial.println("Initializing CAN bus...");
  if (!initializeCAN()) {
    Serial.println("ERROR: CAN initialization failed!");
    Serial.println("Check wiring and restart.");
    while (1) delay(1000);
  }
  Serial.println("✓ CAN bus initialized");

  Serial.println("Initializing NB-IoT modem...");
  if (!initializeNBIoT()) {
    Serial.println("ERROR: NB-IoT initialization failed!");
    Serial.println("Check SIM card and antenna.");
    while (1) delay(1000);
  }
  Serial.println("✓ NB-IoT connected");

  Serial.println("========================================");
  Serial.println("System ready! Starting telemetry...");
  Serial.println("========================================");
  Serial.println();
}

void loop() {
  unsigned long currentTime = millis();

  if (currentTime - lastCANReadTime >= CAN_READ_INTERVAL) {
    readCANMessages();
    lastCANReadTime = currentTime;
  }

  if (currentTime - lastSendTime >= SEND_INTERVAL) {
    calculateDerivedValues();
    sendTelemetry();
    printTelemetry();
    lastSendTime = currentTime;
  }

  delay(10);
}

bool initializeCAN() {
  if (CAN.begin(MCP_ANY, CAN_SPEED, MCP_8MHZ) == CAN_OK) {
    CAN.setMode(MCP_NORMAL);
    return true;
  }
  return false;
}

void readCANMessages() {
  long unsigned int rxId;
  unsigned char len = 0;
  unsigned char rxBuf[8];

  while (CAN.checkReceive() == CAN_MSGAVAIL) {
    CAN.readMsgBuf(&rxId, &len, rxBuf);
    parseCANMessage(rxId, rxBuf, len);
  }
}

void parseCANMessage(long unsigned int canId, unsigned char* data, unsigned char len) {
  // NOTE: Adjust parsing based on your vehicle's CAN protocol
  switch (canId) {
    case CAN_ID_BATTERY_VOLTAGE:
      if (len >= 2) {
        telemetry.voltage = ((data[0] << 8) | data[1]) * 0.1;
      }
      break;

    case CAN_ID_BATTERY_CURRENT:
      if (len >= 2) {
        telemetry.current = ((data[0] << 8) | data[1]) * 0.1 - 3200;
      }
      break;

    case CAN_ID_BATTERY_SOC:
      if (len >= 1) {
        telemetry.soc_percentage = data[0] * 0.5;
      }
      break;

    case CAN_ID_CELL_TEMP_MAX:
      if (len >= 2) {
        telemetry.cell_temp_max = ((data[0] << 8) | data[1]) * 0.1 - 40;
      }
      break;

    case CAN_ID_CELL_TEMP_MIN:
      if (len >= 2) {
        telemetry.cell_temp_min = ((data[0] << 8) | data[1]) * 0.1 - 40;
      }
      break;

    case CAN_ID_CELL_TEMP_AVG:
      if (len >= 2) {
        telemetry.cell_temp_avg = ((data[0] << 8) | data[1]) * 0.1 - 40;
      }
      break;

    case CAN_ID_MOTOR_RPM:
      if (len >= 2) {
        telemetry.motor_rpm = ((data[0] << 8) | data[1]);
      }
      break;

    case CAN_ID_MOTOR_TEMP:
      if (len >= 1) {
        telemetry.motor_temperature = data[0] - 40;
      }
      break;

    case CAN_ID_MOTOR_TORQUE:
      if (len >= 2) {
        telemetry.motor_torque = ((data[0] << 8) | data[1]) * 0.1 - 500;
      }
      break;

    case CAN_ID_GPS_LAT:
      if (len >= 4) {
        int32_t lat_raw = (data[0] << 24) | (data[1] << 16) | (data[2] << 8) | data[3];
        telemetry.latitude = lat_raw / 1000000.0;
      }
      break;

    case CAN_ID_GPS_LON:
      if (len >= 4) {
        int32_t lon_raw = (data[0] << 24) | (data[1] << 16) | (data[2] << 8) | data[3];
        telemetry.longitude = lon_raw / 1000000.0;
      }
      break;

    default:
      break;
  }
}

void calculateDerivedValues() {
  if (telemetry.motor_rpm > 0 && telemetry.motor_torque > 0) {
    telemetry.motor_power = (telemetry.motor_torque * telemetry.motor_rpm) / 9549.0;
  }
}

bool initializeNBIoT() {
  bool connected = false;

  Serial.print("Connecting to network");
  if (nbAccess.begin(PINNUMBER) == NB_READY) {
    Serial.println(" OK");

    Serial.print("Attaching to GPRS with APN: ");
    Serial.print(APN);
    if (gprs.attachGPRS(APN) == GPRS_READY) {
      Serial.println(" OK");
      connected = true;

      Serial.print("Signal strength: ");
      Serial.print(nbAccess.getSignalStrength());
      Serial.println(" dBm");
    } else {
      Serial.println(" FAILED");
    }
  } else {
    Serial.println(" FAILED");
  }

  return connected;
}

void sendTelemetry() {
  StaticJsonDocument<512> doc;
  JsonObject measurements = doc.createNestedObject("measurements");

  measurements["soc_percentage"] = telemetry.soc_percentage;
  measurements["voltage"] = telemetry.voltage;
  measurements["current"] = telemetry.current;
  measurements["cell_temp_max"] = telemetry.cell_temp_max;
  measurements["cell_temp_min"] = telemetry.cell_temp_min;
  measurements["cell_temp_avg"] = telemetry.cell_temp_avg;
  measurements["motor_temperature"] = telemetry.motor_temperature;
  measurements["motor_rpm"] = telemetry.motor_rpm;
  measurements["motor_torque"] = telemetry.motor_torque;
  measurements["motor_power"] = telemetry.motor_power;
  measurements["latitude"] = telemetry.latitude;
  measurements["longitude"] = telemetry.longitude;

  String payload;
  serializeJson(doc, payload);

  Serial.print("Sending data... ");
  http.beginRequest();
  http.post(API_PATH);
  http.sendHeader("Content-Type", "application/json");
  http.sendHeader("Content-Length", payload.length());
  http.beginBody();
  http.print(payload);
  http.endRequest();

  int statusCode = http.responseStatusCode();
  String response = http.responseBody();

  if (statusCode == 200) {
    Serial.println("✓ Success");
  } else {
    Serial.print("✗ Failed (HTTP ");
    Serial.print(statusCode);
    Serial.println(")");
    if (response.length() > 0) {
      Serial.print("Response: ");
      Serial.println(response);
    }
  }
}

void printTelemetry() {
  Serial.println("--- Telemetry ---");
  Serial.print("SOC: "); Serial.print(telemetry.soc_percentage); Serial.println("%");
  Serial.print("Voltage: "); Serial.print(telemetry.voltage); Serial.println("V");
  Serial.print("Current: "); Serial.print(telemetry.current); Serial.println("A");
  Serial.print("Motor RPM: "); Serial.println(telemetry.motor_rpm);
  Serial.print("Motor Temp: "); Serial.print(telemetry.motor_temperature); Serial.println("°C");
  Serial.print("Motor Torque: "); Serial.print(telemetry.motor_torque); Serial.println("Nm");
  Serial.print("Motor Power: "); Serial.print(telemetry.motor_power); Serial.println("kW");
  Serial.println();
}
