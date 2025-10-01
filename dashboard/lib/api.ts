import { useState, useEffect } from 'react'

export interface VehicleData {
  timestamp: string;
  stateOfCharge: {
    percentage: number;
    voltage: number;
    current: number;
  };
  cellTemperature: {
    max: number;
    min: number;
    avg: number;
  };
  motorStats: {
    temperature: number;
    rpm: number;
    torque: number;
    power: number;
  };
  location: {
    latitude: number;
    longitude: number;
  };
}

// Use environment variable or default to relative API endpoint
// Works with nginx proxy routing /api -> API server
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api'
const DEVICE_ID = 'arduino-001'

export async function fetchVehicleData(): Promise<VehicleData> {
  // Fetch latest data from middleman server
  const response = await fetch(`${API_BASE_URL}/data/${DEVICE_ID}?limit=1`)
  if (!response.ok) {
    throw new Error('Failed to fetch vehicle data')
  }

  const rawData = await response.json()

  // Transform middleman server format to dashboard format
  if (!rawData || rawData.length === 0) {
    throw new Error('No data available')
  }

  const latest = rawData[0]
  const measurements = latest.measurements

  return {
    timestamp: latest.timestamp,
    stateOfCharge: {
      percentage: measurements.soc_percentage || 0,
      voltage: measurements.voltage || 0,
      current: measurements.current || 0,
    },
    cellTemperature: {
      max: measurements.cell_temp_max || 0,
      min: measurements.cell_temp_min || 0,
      avg: measurements.cell_temp_avg || 0,
    },
    motorStats: {
      temperature: measurements.motor_temperature || 0,
      rpm: measurements.motor_rpm || 0,
      torque: measurements.motor_torque || 0,
      power: measurements.motor_power || 0,
    },
    location: {
      latitude: measurements.latitude || 0,
      longitude: measurements.longitude || 0,
    },
  }
}

export function useVehicleData(updateInterval: number = 1000) {
  const [data, setData] = useState<VehicleData[]>([])
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    let isMounted = true

    const fetchData = async () => {
      try {
        const newData = await fetchVehicleData()
        if (isMounted) {
          setData(prevData => [...prevData, newData])
          setError(null)
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err : new Error('An error occurred'))
        }
      }
    }

    fetchData()
    const intervalId = setInterval(fetchData, updateInterval)

    return () => {
      isMounted = false
      clearInterval(intervalId)
    }
  }, [updateInterval])

  return { data, error }
}

