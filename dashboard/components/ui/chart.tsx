import * as React from 'react'
import { ResponsiveContainer } from 'recharts'

import { cn } from '@/lib/utils'

export type ChartConfig = Record<string, { label: string; color: string }>

export interface ChartProps extends React.HTMLAttributes<HTMLDivElement> {
  config?: ChartConfig
}

export const ChartContainer = React.forwardRef<HTMLDivElement, ChartProps>(
  ({ className, children, config, ...props }, ref) => {
    return (
      <div ref={ref} className={cn('w-full', className)} {...props}>
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    )
  }
)
ChartContainer.displayName = 'ChartContainer'

export const ChartTooltip = ({ children }: { children: React.ReactNode }) => {
  return children
}

export const ChartTooltipContent = ({
  active,
  payload,
  label,
  config,
}: {
  active?: boolean
  payload?: Array<{ name: string; value: number }>
  label?: string
  config?: ChartConfig
}) => {
  if (!active || !payload || payload.length === 0) {
    return null
  }

  return (
    <div className="rounded-lg border bg-background p-2 shadow-sm">
      <div className="grid gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[0.70rem] uppercase text-muted-foreground">
            {label}
          </span>
        </div>
        {payload.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between gap-2"
          >
            <span className="text-[0.70rem] uppercase text-muted-foreground">
              {config && item.name in config
                ? config[item.name].label
                : item.name}
            </span>
            <span className="font-bold">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

