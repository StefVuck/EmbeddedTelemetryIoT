"use client"

import { useEffect, useState } from "react"
import { MapPin } from "lucide-react"
import Plot from "react-plotly.js"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { VehicleData } from "@/lib/api"

interface MapWidgetProps {
  isConnected: boolean
  data: VehicleData | null
}

const test = [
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


function getMaxSpeed(coordinates: [number, number][]) {
  let maxSpeed = 0;
  for (let i = 1; i < coordinates.length; i++) {
    const point1 = {
      lat: coordinates[i-1][0],
      lon: coordinates[i-1][1],
      timestamp: 1000 // Assuming 1 second intervals
    };
    const point2 = {
      lat: coordinates[i][0],
      lon: coordinates[i][1],
      timestamp: 2000
    };
    const speed = calculateSpeed(point1, point2);
    maxSpeed = Math.max(maxSpeed, speed);
  }
  return maxSpeed;
}


function calculateSpeed(point1: GpsPoint, point2: GpsPoint): number {
  const R = 6371e3;
  const φ1 = point1.lat * Math.PI/180;
  const φ2 = point2.lat * Math.PI/180;
  const Δφ = (point2.lat - point1.lat) * Math.PI/180;
  const Δλ = (point2.lon - point1.lon) * Math.PI/180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
          Math.cos(φ1) * Math.cos(φ2) *
          Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  const distance = R * c;

  const timeDiff = (point2.timestamp - point1.timestamp) / 1000;
  return distance / timeDiff;
}

function getSpeedColor(speed: number): string {
  const normalizedSpeed = Math.min(Math.max(speed / 215, 0), 1);
  let r, g;

  if (normalizedSpeed <= 0.2) {
    r = 255;
    g = 0;
  } else if (normalizedSpeed < 0.85) {
    const adjustedMetric = (normalizedSpeed - 0.2) / (0.85 - 0.2);
    if (adjustedMetric <= 0.5) {
      r = 255;
      g = adjustedMetric * 2 * 255;
    } else {
      r = (1 - (adjustedMetric - 0.5) * 2) * 255;
      g = 255;
    }
  } else {
    r = 0;
    g = 255;
  }
  
  return `rgb(${Math.round(r)}, ${Math.round(g)}, 0)`;
}

export function MapWidget({ isConnected, data }: MapWidgetProps) {
  const [gpsPoints, setGpsPoints] = useState<{ lat: number; lon: number; timestamp: number }[]>([])
  const centerPoint: [number, number] = [52.06801583158799, -1.0178077331970201]
  

  useEffect(() => {
    if (isConnected && data) {
      setGpsPoints((prevPoints) => {
        const newPoint = {
          lat: data.location.latitude,
          lon: data.location.longitude,
          timestamp: Date.now(),
        }
        return [...prevPoints.slice(-19), newPoint]
      })
    }
  }, [isConnected, data])
  
const mapData = [
  // Scatter plot for GPS points
  {
    type: "scattermapbox" as const,
    lat: gpsPoints.map((point) => point.lat),
    lon: gpsPoints.map((point) => point.lon),
    mode: "markers" as const,
    marker: {
      size: 10,
      color: "#FFE600",
    },
    text: gpsPoints.map((point) => new Date(point.timestamp).toLocaleTimeString()),
    hoverinfo: "text" as const,
  },
  // Center point
  {
    type: "scattermapbox" as const,
    lat: [centerPoint[0]],
    lon: [centerPoint[1]],
    mode: "markers" as const,
    marker: {
      size: 15,
      color: "rgba(255, 230, 0, 0.5)",
    },
    text: ["Center"],
    hoverinfo: "text" as const,
  },
];

// Add speed-colored lines between points
for (let i = 1; i < gpsPoints.length; i++) {
  const prevPoint = gpsPoints[i - 1];
  const currPoint = gpsPoints[i];
  const speed = calculateSpeed(prevPoint, currPoint);
  console.log(getMaxSpeed(test))
  mapData.push({
    type: "scattermapbox" as const,
    lat: [prevPoint.lat, currPoint.lat],
    lon: [prevPoint.lon, currPoint.lon],
    mode: "lines" as const,
    line: {
      width: 2,
      color: getSpeedColor(speed),
    },
    hoverinfo: "none" as const,
    showlegend: false,
  });
}

  const mapboxToken = "pk.eyJ1IjoicGxvdGx5bWFwYm94IiwiYSI6ImNrOWJqb2F4djBnMjEzbG50ME9wNnc1NXYifQ.Zme1-Uzoi75IaFbieBDl3A"

  return (
    <Card className="bg-black text-white h-[300px] relative overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <MapPin className="h-5 w-5 text-[#FFE600]" />
          Vehicle Location
        </CardTitle>
      </CardHeader>
      <CardContent className="h-[calc(100%-60px)] p-1">
        <div className="w-full h-full rounded-lg overflow-hidden border border-zinc-800" draggable={false}>
          {isConnected ? (
            <Plot
              data={mapData}
              layout={{
                autosize: true,
                hovermode: "closest" as const,
                mapbox: {
                  style: "open-street-map",
                  accesstoken: mapboxToken,
                  center: {
                    lat: centerPoint[0],
                    lon: centerPoint[1],
                  },
                  bearing: 0,
                  pitch: 0,
                  zoom: 14.0,
                },
                showlegend: false,
                margin: { l: 0, r: 0, t: 0, b: 0 },
                paper_bgcolor: "rgba(0,0,0,0)",
                plot_bgcolor: "rgba(0,0,0,0)",
              }}
              config={{
                responsive: true,
                displayModeBar: true,
                modeBarButtonsToAdd: ["zoomIn", "zoomOut", "resetViews"],
                modeBarButtonsToRemove: ["toImage", "sendDataToCloud"],
                displaylogo: false,
              }}
              style={{ width: "100%", height: "100%" }}
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">No location data available</div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

