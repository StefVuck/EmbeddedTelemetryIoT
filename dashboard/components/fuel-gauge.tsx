'use client'

import { Battery } from 'lucide-react'
import { Bar, BarChart } from 'recharts'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { ChartContainer } from '@/components/ui/chart'

const data = [
  { name: 'Fuel', value: 65 },
]

export function FuelGauge() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Fuel Level</CardTitle>
        <CardDescription>Current fuel percentage</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer className="h-[100px]">
          <BarChart data={data} layout="vertical" barCategoryGap={1}>
            <Bar
              dataKey="value"
              fill="hsl(var(--primary))"
              radius={[0, 4, 4, 0]}
              label={{ position: 'right', fill: 'hsl(var(--foreground))' }}
            />
          </BarChart>
        </ChartContainer>
        <div className="mt-2 flex items-center justify-between text-sm">
          <Battery className="h-4 w-4" />
          <span>{data[0]?.value ?? 0}% remaining</span>
        </div>
      </CardContent>
    </Card>
  )
}

