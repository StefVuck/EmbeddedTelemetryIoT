"use client"

import { useState, useEffect } from "react"
import { Battery } from "lucide-react"
import Plot from "react-plotly.js"
import { WidgetCard } from "./widget-card"
import type { VehicleData } from "@/lib/api"

interface StateOfChargeProps {
  isConnected: boolean
  data: VehicleData | null
}

export function StateOfCharge({ isConnected, data }: StateOfChargeProps) {
  const [localData, setLocalData] = useState({
    stateOfCharge: 0,
    voltage: 0,
    current: 0,
    chartData: {
      x: Array.from({ length: 50 }, (_, i) => new Date(Date.now() - (49 - i) * 1000)),
      y: Array.from({ length: 50 }, () => 0),
    },
  })

  useEffect(() => {
    if (isConnected && data) {
      setLocalData((prevData) => ({
        stateOfCharge: data.stateOfCharge.percentage,
        voltage: data.stateOfCharge.voltage,
        current: data.stateOfCharge.current,
        chartData: {
          x: [...prevData.chartData.x.slice(1), new Date()],
          y: [...prevData.chartData.y.slice(1), data.stateOfCharge.percentage],
        },
      }))
    }
  }, [isConnected, data])

  return (
    <WidgetCard title="State of Charge" icon={<Battery className="h-5 w-5 text-[#FFE600]" />}>
      {{
        front: (
          <div className="flex flex-col justify-center h-full">
            <div className="text-5xl font-mono mb-4">
              {isConnected ? `${localData.stateOfCharge.toFixed(1)}%` : "---%"}
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-[#FFE600]">Voltage</div>
                <div className="font-mono">{isConnected ? `${localData.voltage.toFixed(1)}V` : "---V"}</div>
              </div>
              <div>
                <div className="text-[#FFE600]">Current</div>
                <div className="font-mono">{isConnected ? `${localData.current.toFixed(1)}A` : "---A"}</div>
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
                title: "State of Charge (%)",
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

