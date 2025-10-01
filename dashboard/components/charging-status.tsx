'use client'

import { Zap } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function ChargingStatus() {
  const isCharging = true // This would be dynamically determined in a real application
  const chargingRate = "50 kW" // This would also be dynamic

  return (
    <Card>
      <CardHeader>
        <CardTitle>Charging Status</CardTitle>
        <CardDescription>Current charging information</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Zap className={`h-8 w-8 mr-2 ${isCharging ? 'text-green-500' : 'text-gray-400'}`} />
            <span className="text-lg font-semibold">
              {isCharging ? 'Charging' : 'Not Charging'}
            </span>
          </div>
          {isCharging && (
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Charging at</p>
              <p className="text-lg font-semibold">{chargingRate}</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

