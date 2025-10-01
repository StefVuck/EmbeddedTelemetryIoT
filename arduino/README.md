# Arduino MKR NB 1500 Racing Telemetry

Complete Arduino firmware for reading CAN bus data and sending via NB-IoT.

## Hardware Requirements

- **Arduino MKR NB 1500**
- **MCP2515 CAN Controller Module** (SPI interface)
- **MCP2551 CAN Transceiver** (usually integrated on MCP2515 module)
- **NB-IoT SIM Card** with data plan
- **CAN Bus Connection** to vehicle

## Wiring Diagram

### MCP2515 to Arduino MKR NB 1500

| MCP2515 Pin | Arduino Pin | Description |
|-------------|-------------|-------------|
| VCC         | VCC (3.3V)  | Power supply |
| GND         | GND         | Ground |
| CS          | Pin 7       | Chip Select (configurable) |
| SO (MISO)   | Pin 10      | SPI Data Out |
| SI (MOSI)   | Pin 8       | SPI Data In |
| SCK         | Pin 9       | SPI Clock |
| INT         | Pin 2       | Interrupt (optional) |

### CAN Bus Connection

| MCP2551 Pin | Connection |
|-------------|------------|
| CANH        | Vehicle CAN High |
| CANL        | Vehicle CAN Low |

**Important**: Add 120Ω termination resistor between CANH and CANL if required by your vehicle's CAN bus.

## Required Libraries

Install via Arduino Library Manager:

1. **MKRNB** (built-in)
2. **ArduinoHttpClient** by Arduino
3. **mcp_can** by coryjfowler
4. **ArduinoJson** by Benoit Blanchon (v6.x)

### Installation Steps

1. Open Arduino IDE
2. Go to `Sketch → Include Library → Manage Libraries`
3. Search and install each library above

## Configuration

Edit `racing_telemetry.ino` before uploading:

### 1. Network Settings

```cpp
const char PINNUMBER[] = "";  // Your SIM PIN (if required)
const char APN[] = "your-apn-here";  // Your carrier's APN
```

**Common APNs:**
- 1NCE: `iot.1nce.net`
- Vodafone: `nb.inetd.com`
- AT&T: `m2m.com.attz`
- T-Mobile: `iot.truphone.com`

### 2. Server Settings

```cpp
const char SERVER_ADDRESS[] = "xxx.xxx.xxx.xx";  // Your server IP
const int SERVER_PORT = 8000;
const char API_PATH[] = "/data/arduino-001";
```

### 3. CAN Bus Speed

```cpp
#define CAN_SPEED CAN_500KBPS  // Match your vehicle
```

**Options**: `CAN_125KBPS`, `CAN_250KBPS`, `CAN_500KBPS`, `CAN_1000KBPS`

### 4. CAN Message IDs

Update these to match your vehicle's CAN protocol:

```cpp
#define CAN_ID_BATTERY_VOLTAGE  0x100
#define CAN_ID_BATTERY_CURRENT  0x101
// ... etc
```

**How to find your CAN IDs:**
1. Use a CAN bus analyser (e.g., CANable, PCAN-USB)
2. Sniff CAN traffic while vehicle is operating
3. Identify which message IDs contain the data you need
4. Update the defines accordingly

### 5. CAN Message Parsing

Update `parseCANMessage()` function to match your vehicle's data format:

```cpp
case CAN_ID_BATTERY_VOLTAGE:
  if (len >= 2) {
    // Adjust formula based on your vehicle's protocol
    telemetry.voltage = ((data[0] << 8) | data[1]) * 0.1;
  }
  break;
```

**Common formats:**
- **16-bit integer**: `(data[0] << 8) | data[1]`
- **32-bit integer**: `(data[0] << 24) | (data[1] << 16) | (data[2] << 8) | data[3]`
- **Scaling**: Multiply by scale factor (e.g., `* 0.1` for 0.1V per bit)
- **Offset**: Add/subtract offset (e.g., `- 40` for temperature)

## Upload Instructions

1. Connect Arduino MKR NB 1500 via USB
2. Select board: `Tools → Board → Arduino MKR NB 1500`
3. Select port: `Tools → Port → (your port)`
4. Click Upload

## Testing

### Serial Monitor Output

Open Serial Monitor (115200 baud) to see:

```
========================================
Racing Telemetry System Starting...
========================================
Initializing CAN bus...
✓ CAN bus initialized
Initializing NB-IoT modem...
Connecting to network OK
Attaching to GPRS with APN: iot.1nce.net OK
Signal strength: -67 dBm
✓ NB-IoT connected
========================================
System ready! Starting telemetry...
========================================

--- Telemetry ---
SOC: 85.5%
Voltage: 387.2V
Current: -120.5A
Motor RPM: 5420
Motor Temp: 72.3°C
Motor Torque: 95.2Nm
Motor Power: 54.1kW
Speed: 54.2 km/h

Sending data... ✓ Success
```

### Troubleshooting

**CAN Bus Issues:**
- Check wiring connections
- Verify CAN bus speed matches vehicle
- Ensure 120Ω termination resistor if needed
- Check if CAN High/Low are swapped

**NB-IoT Issues:**
- Check SIM card has active data plan
- Verify APN is correct
- Ensure good signal strength (> -100 dBm)
- Try moving to location with better coverage
- Check antenna is connected

**No Data Sent:**
- Verify server IP/port is correct
- Check firewall allows incoming connections
- Test server with: `curl http://SERVER_IP:8000/health`
- Enable verbose HTTP debugging in code

**Wrong Data Values:**
- CAN message parsing likely incorrect
- Use CAN sniffer to verify message formats
- Check endianness (byte order)
- Verify scaling factors and offsets

## Data Format

Arduino sends JSON payload:

```json
{
  "measurements": {
    "soc_percentage": 85.5,
    "voltage": 387.2,
    "current": -120.5,
    "cell_temp_max": 42.1,
    "cell_temp_min": 38.5,
    "cell_temp_avg": 40.2,
    "motor_temperature": 72.3,
    "motor_rpm": 5420,
    "motor_torque": 95.2,
    "motor_power": 54.1,
    "latitude": 51.5074,
    "longitude": -0.1278,
  }
}
```

## Power Consumption

**Typical current draw:**
- Idle: ~5-10mA
- CAN active: ~20-30mA
- NB-IoT transmitting: ~200-300mA (peaks)


## Advanced Configuration

### Adjust Send Frequency

```cpp
#define SEND_INTERVAL 5000   // milliseconds
```

**Considerations:**
- More frequent = more data, higher cellular costs
- Less frequent = delayed updates, lower costs
- NB-IoT has data limits (check your plan)

### Add More CAN IDs

1. Define new CAN ID:
```cpp
#define CAN_ID_BRAKE_TEMP 0x210
```

2. Add to telemetry struct:
```cpp
struct TelemetryData {
  // ... existing fields
  float brake_temp = 0.0;
}
```

3. Add parsing case:
```cpp
case CAN_ID_BRAKE_TEMP:
  if (len >= 1) {
    telemetry.brake_temp = data[0] - 40;
  }
  break;
```

4. Add to JSON payload:
```cpp
measurements["brake_temp"] = telemetry.brake_temp;
```

## Production Deployment

**Before deploying to vehicle:**

1. ✅ Test all CAN message parsing
2. ✅ Verify data accuracy against vehicle displays
3. ✅ Test cellular connectivity in target area
4. ✅ Test with vehicle running


## Support

For issues:
1. Check wiring diagram
2. Review Serial Monitor output
3. Test each component separatel4. Check server logs: `docker-compose logs -f api`
4. Verify API receives data: `curl http://SERVER_IP:8000/data/arduino-001`
