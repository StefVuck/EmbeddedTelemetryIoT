'use client'

import { PieChart, Pie, Cell, Label } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer } from '@/components/ui/chart'

const data = [
  { name: 'Speed', value: 75 },
  { name: 'Remaining', value: 25 },
]

const COLORS = ['hsl(var(--primary))', 'hsl(var(--muted))']

export function SpeedGauge() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Speed</CardTitle>
        <CardDescription>Current vehicle speed</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer className="h-[200px]">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              fill="#8884d8"
              paddingAngle={5}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
              <Label
                value={`${data[0]?.value ?? 0} MPH`}
                position="center"
                fill="hsl(var(--foreground))"
                style={{
                  fontSize: '24px',
                  fontWeight: 'bold',
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

