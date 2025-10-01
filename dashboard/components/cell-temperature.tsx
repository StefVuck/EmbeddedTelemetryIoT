"use client"

import { useState, useEffect } from "react"
import { Thermometer } from "lucide-react"
import Plot from "react-plotly.js"
import { WidgetCard } from "./widget-card"
import { getTemperatureColor } from "@/lib/utils"
import type { VehicleData } from "@/lib/api"

interface CellTemperatureProps {
  isConnected: boolean
  data: VehicleData | null
}

export function CellTemperature({ isConnected, data }: CellTemperatureProps) {
  const [localData, setLocalData] = useState({
    max: 0,
    min: 0,
    avg: 0,
    chartData: {
      x: Array.from({ length: 50 }, (_, i) => new Date(Date.now() - (49 - i) * 1000)),
      y: Array.from({ length: 50 }, () => 0),
    },
  })

  useEffect(() => {
    if (isConnected && data) {
      setLocalData((prevData) => ({
        max: data.cellTemperature.max,
        min: data.cellTemperature.min,
        avg: data.cellTemperature.avg,
        chartData: {
          x: [...prevData.chartData.x.slice(1), new Date()],
          y: [...prevData.chartData.y.slice(1), data.cellTemperature.avg],
        },
      }))
    }
  }, [isConnected, data])

  return (
    <WidgetCard title="Cell Temperature" icon={<Thermometer className="h-5 w-5 text-[#FFE600]" />}>
      {{
        front: (
          <div className="flex flex-col justify-center h-full">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <div className="text-[#FFE600] text-sm">Max</div>
                <div className={`text-2xl font-mono ${isConnected ? getTemperatureColor(localData.max) : ""}`}>
                  {isConnected ? `${localData.max.toFixed(1)}°C` : "---°C"}
                </div>
              </div>
              <div>
                <div className="text-[#FFE600] text-sm">Min</div>
                <div className={`text-2xl font-mono ${isConnected ? getTemperatureColor(localData.min) : ""}`}>
                  {isConnected ? `${localData.min.toFixed(1)}°C` : "---°C"}
                </div>
              </div>
              <div>
                <div className="text-[#FFE600] text-sm">Avg</div>
                <div className={`text-2xl font-mono ${isConnected ? getTemperatureColor(localData.avg) : ""}`}>
                  {isConnected ? `${localData.avg.toFixed(1)}°C` : "---°C"}
                </div>
              </div>
            </div>
          </div>
        ),
        back: (
          <Plot
            data={[
              {
                x: localData.chartData.x,
                y: localData.chartData.y,
                type: "scatter",
                mode: "lines",
                marker: { color: "#FFE600" },
              },
            ]}
            layout={{
              autosize: true,
              paper_bgcolor: "rgba(0,0,0,0)",
              plot_bgcolor: "rgba(0,0,0,0)",
              font: {
                color: "#FFFFFF",
              },
              xaxis: {
                title: "Time",
                showgrid: false,
                zeroline: false,
              },
              yaxis: {
                title: "Temperature (°C)",
                range: [0, 100],
                showgrid: false,
                zeroline: false,
              },
              margin: { t: 10, r: 10, b: 50, l: 50 },
            }}
            config={{ responsive: true }}
            style={{ width: "100%", height: "100%" }}
          />
        ),
      }}
    </WidgetCard>
  )
}

