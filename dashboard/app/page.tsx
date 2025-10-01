'use client'

import { useState, Suspense } from 'react'
import dynamic from 'next/dynamic'
import type { FC } from 'react'

// Dynamically import Framer Motion to avoid SSR issues
const MotionDiv = dynamic(async () => {
  const mod = await import('framer-motion');
  return mod.motion.div;
}, { ssr: false })

const AnimatePresence = dynamic(async () => {
  const mod = await import('framer-motion');
  return mod.AnimatePresence;
}, { ssr: false })

const Login = dynamic<FC>(() => import('../components/login').then(mod => mod.default as FC), { ssr: false })
const Dashboard = dynamic<FC>(() => import('../components/dashboard').then(mod => mod.default as FC), { ssr: false })

export default function Page() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AnimatePresence mode="wait">
        {!isLoggedIn ? (
          <MotionDiv
            key="login"
            initial={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '-100%' }}
            transition={{ duration: 0.5 }}
          >
            <Login onLogin={() => setIsLoggedIn(true)} />
          </MotionDiv>
        ) : (
          <MotionDiv
            key="dashboard"
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Dashboard />
          </MotionDiv>
        )}
      </AnimatePresence>
    </Suspense>
  )
}