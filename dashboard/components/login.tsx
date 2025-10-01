'use client'

import { useState, useCallback, Suspense } from 'react'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

// Dynamically import motion components with Suspense fallback
const MotionDiv = dynamic(() => import('framer-motion').then(mod => mod.motion.div), { ssr: false })
const AnimatePresence = dynamic(() => import('framer-motion').then(mod => mod.AnimatePresence), { ssr: false })

interface LoginProps {
  onLogin: () => void
}

export default function Login({ onLogin }: LoginProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)

  const handleLogin = useCallback(() => {
    if (password === 'password123') {
      onLogin()
    } else {
      setError(true)
      setTimeout(() => setError(false), 500) // Reset error state after animation
    }
  }, [password, onLogin])

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white">
      <Suspense fallback={<p>Loading...</p>}>
        <MotionDiv
          initial={{ y: 0 }}
          animate={{ y: showPassword ? -50 : 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center"
        >
          <Image
            src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-0EHZ4tHs26863DsGU9bXelFxhm2A7b.png"
            alt="Logo"
            width={200}
            height={67}
            className="mb-4"
          />
          <h1 className="text-2xl font-mono mb-8 text-[#FFE600]">Telemetry Dashboard</h1>
          {!showPassword && (
            <Button
              onClick={() => setShowPassword(true)}
              variant="outline"
              aria-label="Login button"
              className="bg-transparent text-[#FFE600] border-[#FFE600]"
            >
              Log In
            </Button>
          )}
        </MotionDiv>
      </Suspense>

      <AnimatePresence>
        {showPassword && (
          <MotionDiv
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.5 }}
            className="mt-8"
          >
            <div className="flex items-center">
              <Input
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-zinc-900 text-white border-[#FFE600] mr-2"
              />
              <Button onClick={handleLogin} className="bg-[#FFE600] text-black">
                Enter
              </Button>
            </div>
          </MotionDiv>
        )}
      </AnimatePresence>

      <MotionDiv animate={{ x: error ? [-10, 10, -10, 10, 0] : 0 }} transition={{ duration: 0.5 }}>
        {error && <p className="text-red-500 mt-4">Incorrect password. Please try again.</p>}
      </MotionDiv>
    </div>
  )
}