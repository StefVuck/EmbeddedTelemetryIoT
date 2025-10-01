'use client'

import { TrendingUp } from 'lucide-react'
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'

const chartData = [
  { time: '0min', temperature: 180 },
  { time: '5min', temperature: 185 },
  { time: '10min', temperature: 190 },
  { time: '15min', temperature: 188 },
  { time: '20min', temperature: 192 },
  { time: '25min', temperature: 195 },
]

export function TemperatureChart() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Engine Temperature</CardTitle>
        <CardDescription>Last 30 minutes</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer>
          <LineChart
            data={chartData}
            margin={{ top: 5, right: 20, bottom: 5, left: 0 }}
          >
            <Line type="monotone" dataKey="temperature" stroke="hsl(var(--primary))" strokeWidth={2} />
            <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="5 5" />
            <XAxis dataKey="time" />
            <YAxis />
            <ChartTooltip content={<ChartTooltipContent />} />
          </LineChart>
        </ChartContainer>
      </CardContent>
      <CardFooter>
        <div className="flex items-center text-sm text-muted-foreground">
          <TrendingUp className="mr-1 h-4 w-4" />
          Trending up by 15°F in the last 30 minutes
        </div>
      </CardFooter>
    </Card>
  )
}

