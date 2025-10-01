"use client"

import { useState, useEffect } from "react"
import { X, CheckCircle, XCircle } from "lucide-react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"

interface HamburgerMenuProps {
  isOpen: boolean
  onClose: () => void
  onResetDashboard: () => void
  isConnected: boolean
  onSimulateData: () => void
}

export function HamburgerMenu({ isOpen, onClose, onResetDashboard, isConnected, onSimulateData }: HamburgerMenuProps) {
  const [isSimulating, setIsSimulating] = useState(false)

  const handleSimulateData = () => {
    setIsSimulating(true)
    onSimulateData()
    setTimeout(() => setIsSimulating(false), 60000)
  }

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="left" className="w-[300px] sm:w-[400px] bg-black text-white">
        <SheetHeader>
          <SheetTitle className="text-[#FFE600]">Dashboard Options</SheetTitle>
        </SheetHeader>
        <div className="py-4">
          <Button variant="outline" className="w-full mb-4" onClick={onResetDashboard}>
            Reset Dashboard
          </Button>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span>API Connection Status:</span>
              {isConnected ? (
                <div className="flex items-center text-green-500">
                  <CheckCircle className="mr-2" size={20} />
                  Connected
                </div>
              ) : (
                <div className="flex items-center text-red-500">
                  <XCircle className="mr-2" size={20} />
                  Disconnected
                </div>
              )}
            </div>
            <Button variant="default" className="w-full" onClick={handleSimulateData} disabled={isSimulating}>
              {isSimulating ? "Simulating..." : "Simulate Data for 60s"}
            </Button>
          </div>
        </div>
        <Button
          variant="ghost"
          className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary"
          onClick={onClose}
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </Button>
      </SheetContent>
    </Sheet>
  )
}

