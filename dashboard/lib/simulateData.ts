import type { VehicleData } from "./api"

const circuitCoordinates = [
  [52.067845128164876, -1.020969987313144],
  [52.06713035695071, -1.0192982214684818],
  [52.06657368388117, -1.0194080650501554],
  [52.066364517938865, -1.0186204060466941],
  [52.065975829036596, -1.017650567527836],
  [52.06563489995291, -1.0174978580786216],
  [52.06543725872178, -1.0169700730283036],
  [52.065806188312365, -1.0166673333801515],
  [52.06617840882844, -1.0168307592079149],
  [52.06656709596752, -1.0168307592079149],
  [52.067362576490595, -1.0164717581857177],
  [52.06884569467066, -1.015862922288543],
  [52.0692343585996, -1.015308346091144],
  [52.07005614111463, -1.0148395014632372],
  [52.070644060410764, -1.0138562672527915],
  [52.07095201503877, -1.0138321552454166],
  [52.07094542779622, -1.014493895892262],
  [52.07033775048109, -1.0156110856621128],
  [52.06973994603523, -1.0167416709496855],
  [52.06868594623612, -1.0193859546858002],
  [52.06812827931229, -1.0208140983619955],
]

let currentCoordinateIndex = 0

export function generateSimulatedData(): VehicleData {
  const timestamp = new Date(Date.now()).toISOString();
  // Simulate state of charge
  const stateOfCharge = {
    percentage: Math.random() * 20 + 80, // 80% to 100%
    voltage: Math.random() * 50 + 350, // 350V to 400V
    current: Math.random() * 20 - 0, // -0A to 20A
  }

  // Simulate cell temperature
  const cellTemperature = {
    max: Math.random() * 10 + 35, // 35°C to 45°C
    min: Math.random() * 5 + 35, // 35°C to 40°C
    avg: Math.random() * 7 + 37, // 37°C to 44°C
  }

  // Simulate motor stats
  const motorStats = {
    temperature: Math.random() * 30 + 50, // 50°C to 80°C
    rpm: Math.random() * 2000 + 2000, // 2000 to 4000 RPM
    torque: Math.random() * 150 + 200, // 200 to 350 Nm
    power: Math.random() * 100 + 100, // 100 to 200 kW
  }

  // Simulate location
  const location = {
    latitude: circuitCoordinates[currentCoordinateIndex][0],
    longitude: circuitCoordinates[currentCoordinateIndex][1],
  }

  // Move to next coordinate for next simulation
  currentCoordinateIndex = (currentCoordinateIndex + 1) % circuitCoordinates.length

  return {
    timestamp,
    stateOfCharge,
    cellTemperature,
    motorStats,
    location,
  }
}

