"use client"

import { useState, useEffect } from "react"
import { Gauge } from "lucide-react"
import Plot from "react-plotly.js"
import { WidgetCard } from "./widget-card"
import { getTemperatureColor } from "@/lib/utils"
import type { VehicleData } from "@/lib/api"

interface MotorStatsProps {
  isConnected: boolean
  data: VehicleData | null
}

export function MotorStats({ isConnected, data }: MotorStatsProps) {
  const [localData, setLocalData] = useState({
    temperature: 0,
    rpm: 0,
    torque: 0,
    power: 0,
    chartData: {
      x: Array.from({ length: 50 }, (_, i) => new Date(Date.now() - (49 - i) * 1000)),
      y: Array.from({ length: 50 }, () => 0),
    },
  })

  useEffect(() => {
    if (isConnected && data) {
      setLocalData((prevData) => ({
        temperature: data.motorStats.temperature,
        rpm: data.motorStats.rpm,
        torque: data.motorStats.torque,
        power: data.motorStats.power,
        chartData: {
          x: [...prevData.chartData.x.slice(1), new Date()],
          y: [...prevData.chartData.y.slice(1), data.motorStats.rpm],
        },
      }))
    }
  }, [isConnected, data])

  return (
    <WidgetCard title="Motor Statistics" icon={<Gauge className="h-5 w-5 text-[#FFE600]" />}>
      {{
        front: (
          <div className="flex flex-col justify-center h-full">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-[#FFE600] text-sm">Temperature</div>
                <div className={`text-xl font-mono ${isConnected ? getTemperatureColor(localData.temperature) : ""}`}>
                  {isConnected ? `${localData.temperature.toFixed(1)}°C` : "---°C"}
                </div>
              </div>
              <div>
                <div className="text-[#FFE600] text-sm">RPM</div>
                <div className="text-xl font-mono">{isConnected ? Math.round(localData.rpm) : "---"}</div>
              </div>
              <div>
                <div className="text-[#FFE600] text-sm">Torque</div>
                <div className="text-xl font-mono">{isConnected ? `${Math.round(localData.torque)} Nm` : "--- Nm"}</div>
              </div>
              <div>
                <div className="text-[#FFE600] text-sm">Power</div>
                <div className="text-xl font-mono">{isConnected ? `${localData.power.toFixed(1)} kW` : "--- kW"}</div>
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
                title: "RPM",
                range: [0, 5000],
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

