"use client"

import { useState, useCallback, useEffect } from "react"
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd"
import Image from "next/image"
import { HamburgerMenu } from "./hamburger-menu"
import { StateOfCharge } from "./state-of-charge"
import { CellTemperature } from "./cell-temperature"
import { MotorStats } from "./motor-stats"
import { MapWidget } from "./map-widget"
import { ExportMenu } from "./export-menu"
import { Menu, ChevronUp, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { generateSimulatedData } from "@/lib/simulateData"
import { useVehicleData, type VehicleData } from "@/lib/api"

const widgetComponents = {
  stateOfCharge: StateOfCharge,
  cellTemperature: CellTemperature,
  motorStats: MotorStats,
  mapWidget: MapWidget,
}

type WidgetKey = keyof typeof widgetComponents

export default function Dashboard() {
  const [activeWidgets, setActiveWidgets] = useState<WidgetKey[]>(["stateOfCharge", "cellTemperature", "mapWidget"])
  const [dockWidgets, setDockWidgets] = useState<WidgetKey[]>(["motorStats"])
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isDockVisible, setIsDockVisible] = useState(true)
  const [isSimulating, setIsSimulating] = useState(false)

  // Use real API data
  const { data: apiData, error } = useVehicleData(2000) // Poll every 2 seconds
  const isConnected = apiData && apiData.length > 0 && !error
  const vehicleData = apiData && apiData.length > 0 ? apiData[apiData.length - 1] : null
  const historicalVehicleData = apiData || []

  const onDragEnd = (result: any) => {
    if (!result.destination) return

    const sourceList = result.source.droppableId === "dashboard" ? activeWidgets : dockWidgets
    const destList = result.destination.droppableId === "dashboard" ? activeWidgets : dockWidgets

    const [removed] = sourceList.splice(result.source.index, 1)
    destList.splice(result.destination.index, 0, removed)

    setActiveWidgets([...activeWidgets])
    setDockWidgets([...dockWidgets])
  }

  const resetDashboard = () => {
    setActiveWidgets(["stateOfCharge", "cellTemperature", "mapWidget"])
    setDockWidgets(["motorStats"])
  }

  const handleSimulateData = () => {
    // Simulation is now handled by the real API + simulate_arduino.py script
    // This button is kept for UI compatibility but does nothing
    console.log("Using real API data - run simulate_arduino.py to generate data")
  }

  const exportAllData = useCallback(() => {
    if (!historicalVehicleData || !Array.isArray(historicalVehicleData)) {
      console.error("No vehicle data available for export.");
      return;
    }

    try {
      const headers = [
        "Timestamp",
        "State of Charge",
        "Voltage",
        "Current",
        "Cell Temp Max",
        "Cell Temp Min",
        "Cell Temp Avg",
        "Motor Temp",
        "Motor RPM",
        "Motor Torque",
        "Motor Power",
        "Latitude",
        "Longitude",
      ];
      const csvRows = [headers.join(",")];

      historicalVehicleData.forEach(data => {
        const row = [
          data.timestamp,
          data.stateOfCharge.percentage.toFixed(2),
          data.stateOfCharge.voltage.toFixed(2),
          data.stateOfCharge.current.toFixed(2),
          data.cellTemperature.max.toFixed(2),
          data.cellTemperature.min.toFixed(2),
          data.cellTemperature.avg.toFixed(2),
          data.motorStats.temperature.toFixed(2),
          data.motorStats.rpm.toFixed(0),
          data.motorStats.torque.toFixed(2),
          data.motorStats.power.toFixed(2),
          data.location.latitude.toFixed(6),
          data.location.longitude.toFixed(6),
        ];
        csvRows.push(row.join(","));
      });

      const csvContent = csvRows.join("\n");

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `dashboard_data_${new Date().toISOString()}.csv`);
        link.style.visibility = "hidden";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } catch (error) {
      console.error("Error exporting data:", error);
    }
  }, [historicalVehicleData])

  const toggleDock = () => {
    setIsDockVisible(!isDockVisible)
  }

  return (
    <div className="min-h-screen bg-black text-white pb-24">
      <div className="container mx-auto p-4">
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => setIsMenuOpen(true)}
            className="text-[#FFE600] focus:outline-none"
            aria-label="Open menu"
          >
            <Menu size={24} />
          </button>
          <Image
            src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-0EHZ4tHs26863DsGU9bXelFxhm2A7b.png"
            alt="Logo"
            width={120}
            height={40}
            className="h-10 w-auto"
          />
          <ExportMenu onExport={exportAllData} />
        </div>

        <HamburgerMenu
          isOpen={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
          onResetDashboard={resetDashboard}
          isConnected={isConnected}
          onSimulateData={handleSimulateData}
        />

        <DragDropContext onDragEnd={onDragEnd}>
          <Droppable droppableId="dashboard">
            {(provided) => (
              <div
                {...provided.droppableProps}
                ref={provided.innerRef}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
              >
                {activeWidgets.map((widgetKey, index) => {
                  const Widget = widgetComponents[widgetKey]
                  return (
                    <Draggable key={widgetKey} draggableId={widgetKey} index={index}>
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className="cursor-move"
                        >
                          <Widget isConnected={isConnected} data={vehicleData} />
                        </div>
                      )}
                    </Draggable>
                  )
                })}
                {provided.placeholder}
              </div>
            )}
          </Droppable>

          {/* Dock */}
          <div className="fixed bottom-0 left-0 right-0 bg-zinc-900 border-t border-zinc-800">
            <Button variant="ghost" size="sm" className="w-full text-[#FFE600]" onClick={toggleDock}>
              {isDockVisible ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
              <span className="ml-2">{isDockVisible ? "Hide Dock" : "Show Dock"}</span>
            </Button>
            {isDockVisible && (
              <Droppable droppableId="dock" direction="horizontal">
                {(provided) => (
                  <div {...provided.droppableProps} ref={provided.innerRef} className="p-4">
                    <div className="container mx-auto">
                      <div className="text-sm text-[#FFE600] mb-2">Available Widgets</div>
                      <div className="flex gap-4 overflow-x-auto pb-2">
                        {dockWidgets.map((widgetKey, index) => {
                          const Widget = widgetComponents[widgetKey]
                          return (
                            <Draggable key={widgetKey} draggableId={widgetKey} index={index}>
                              {(provided) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className="cursor-move w-[300px] shrink-0"
                                >
                                  <Widget isConnected={isConnected} data={vehicleData} />
                                </div>
                              )}
                            </Draggable>
                          )
                        })}
                        {provided.placeholder}
                      </div>
                    </div>
                  </div>
                )}
              </Droppable>
            )}
          </div>
        </DragDropContext>
      </div>
    </div>
  )
}

