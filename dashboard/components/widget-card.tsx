'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeftRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface WidgetCardProps {
  title: string;
  icon: React.ReactNode;
  children: {
    front: React.ReactNode;
    back: React.ReactNode;
  };
}

export function WidgetCard({ title, icon, children }: WidgetCardProps) {
  const [isFlipped, setIsFlipped] = useState(false)

  const handleFlip = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsFlipped((prev) => !prev)
  }

  return (
    <Card className="bg-black text-white h-[300px] relative overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-lg relative">
          <div className="flex items-center gap-2 pointer-events-none">
            {icon}
            {title}
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-[#FFE600] absolute top-0 right-0 pointer-events-auto"
            onClick={handleFlip}
          >
            <ArrowLeftRight className="h-4 w-4" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="h-[calc(100%-60px)] p-0">
        <AnimatePresence initial={false} mode="wait">
          {!isFlipped ? (
            <motion.div
              key="front"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 p-6 pointer-events-none"
            >
              {children.front}
            </motion.div>
          ) : (
            <motion.div
              key="back"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-10"
            >
              {children.back}
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  )
}