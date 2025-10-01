import * as React from 'react'
import { MoreHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface ExportMenuProps {
  onExport: () => void;
}

export function ExportMenu({ onExport }: ExportMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onExport}>
          Export All Data
        </DropdownMenuItem>
        <DropdownMenuItem disabled>
          Export State of Charge
        </DropdownMenuItem>
        <DropdownMenuItem disabled>
          Export Cell Temperature
        </DropdownMenuItem>
        <DropdownMenuItem disabled>
          Export Motor Stats
        </DropdownMenuItem>
        <DropdownMenuItem disabled>
          Export Map Data
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

