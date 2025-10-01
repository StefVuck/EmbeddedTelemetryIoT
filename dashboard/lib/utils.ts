import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(value: number, precision: number = 1): string {
  return value.toFixed(precision)
}

export function getTemperatureColor(temp: number): string {
  if (temp > 80) return 'text-red-500'
  if (temp > 60) return 'text-yellow-500'
  return 'text-green-500'
}

