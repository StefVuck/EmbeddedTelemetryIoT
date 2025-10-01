'use client'

import { TrendingDown } from 'lucide-react'
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'

const chartData = [
  { time: '0min', range: 250 },
  { time: '10min', range: 245 },
  { time: '20min', range: 240 },
  { time: '30min', range: 235 },
  { time: '40min', range: 230 },
  { time: '50min', range: 225 },
]

export function RangeChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Estimated Range</CardTitle>
        <CardDescription>Last 60 minutes</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer>
          <LineChart
            data={chartData}
            margin={{ top: 5, right: 20, bottom: 5, left: 0 }}
          >
            <Line type="monotone" dataKey="range" stroke="hsl(var(--primary))" strokeWidth={2} />
            <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="5 5" />
            <XAxis dataKey="time" />
            <YAxis />
            <ChartTooltip content={<ChartTooltipContent />} />
          </LineChart>
        </ChartContainer>
      </CardContent>
      <CardFooter>
        <div className="flex items-center text-sm text-muted-foreground">
          <TrendingDown className="mr-1 h-4 w-4" />
          Range decreased by 25 miles in the last hour
        </div>
      </CardFooter>
    </Card>
  )
}

