'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import {
  RiScales3Line,
  RiUserLine,
  RiLockLine,
  RiEyeLine,
  RiEyeOffLine,
  RiArrowRightLine,
  RiShieldCheckLine,
  RiFileListLine,
  RiAlarmWarningLine,
} from 'react-icons/ri'

interface LoginPageProps {
  onLogin: (name: string) => void
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!name.trim()) {
      setError('Please enter your name')
      return
    }
    if (!password.trim()) {
      setError('Please enter a password')
      return
    }
    if (password.length < 4) {
      setError('Password must be at least 4 characters')
      return
    }

    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      onLogin(name.trim())
    }, 800)
  }

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Left panel - branding */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-20 left-10 w-72 h-72 rounded-full border border-primary-foreground/20" />
          <div className="absolute bottom-32 right-16 w-96 h-96 rounded-full border border-primary-foreground/20" />
          <div className="absolute top-1/2 left-1/3 w-48 h-48 rounded-full border border-primary-foreground/20" />
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-primary-foreground/15 backdrop-blur-sm">
              <RiScales3Line className="w-7 h-7" />
            </div>
            <div>
              <h1 className="font-serif text-3xl font-semibold tracking-wide">Lexa AI</h1>
              <p className="text-sm opacity-80 tracking-wider">Legal Advocate Platform</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 space-y-8">
          <div>
            <h2 className="font-serif text-2xl font-semibold mb-4 leading-snug tracking-wide">
              Your AI-Powered Legal<br />Advocate for Indian Law
            </h2>
            <p className="text-sm opacity-75 leading-relaxed max-w-md">
              Get comprehensive legal analysis, applicable IPC/BNS sections, procedural guidance, and emergency triage -- all powered by advanced AI trained on Indian legal frameworks.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary-foreground/10 shrink-0 mt-0.5">
                <RiFileListLine className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-medium">Legal Section Mapping</p>
                <p className="text-xs opacity-60 leading-relaxed">Automatic identification of applicable IPC, BNS, CrPC, and special statutes</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary-foreground/10 shrink-0 mt-0.5">
                <RiShieldCheckLine className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-medium">Procedural Guidance</p>
                <p className="text-xs opacity-60 leading-relaxed">Step-by-step filing procedures, court jurisdiction, and required documents</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary-foreground/10 shrink-0 mt-0.5">
                <RiAlarmWarningLine className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-medium">Emergency Triage</p>
                <p className="text-xs opacity-60 leading-relaxed">Urgency assessment with emergency contacts and immediate remedies</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10">
          <Separator className="bg-primary-foreground/15 mb-4" />
          <p className="text-xs opacity-50 tracking-wide">
            AI-generated legal information. Not a substitute for professional legal counsel.
          </p>
        </div>
      </div>

      {/* Right panel - login form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile branding */}
          <div className="lg:hidden text-center mb-6">
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-primary/10">
                <RiScales3Line className="w-6 h-6 text-primary" />
              </div>
              <div className="text-left">
                <h1 className="font-serif text-2xl font-semibold tracking-wide">Lexa AI</h1>
                <p className="text-xs text-muted-foreground tracking-wider">Legal Advocate Platform</p>
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-semibold tracking-wide">Welcome</h2>
            <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
              Sign in to access your legal consultation dashboard
            </p>
          </div>

          <Card className="border-border/40 shadow-lg">
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label htmlFor="login-name" className="text-sm font-medium flex items-center gap-1.5">
                    <RiUserLine className="w-3.5 h-3.5 text-muted-foreground" />
                    Full Name
                  </label>
                  <Input
                    id="login-name"
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => { setName(e.target.value); setError('') }}
                    className="h-11 bg-background border-border/40 focus:border-primary/50"
                    autoComplete="name"
                    autoFocus
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="login-password" className="text-sm font-medium flex items-center gap-1.5">
                    <RiLockLine className="w-3.5 h-3.5 text-muted-foreground" />
                    Password
                  </label>
                  <div className="relative">
                    <Input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setError('') }}
                      className="h-11 pr-10 bg-background border-border/40 focus:border-primary/50"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                      tabIndex={-1}
                    >
                      {showPassword ? <RiEyeOffLine className="w-4 h-4" /> : <RiEyeLine className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="bg-destructive/10 text-destructive text-sm rounded-lg px-3 py-2.5 border border-destructive/20">
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full h-11 font-medium text-sm tracking-wide"
                  disabled={loading}
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      Signing in...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      Sign In
                      <RiArrowRightLine className="w-4 h-4" />
                    </span>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Separator className="flex-1 bg-border/30" />
              <span className="text-xs text-muted-foreground">Powered by AI</span>
              <Separator className="flex-1 bg-border/30" />
            </div>
            <p className="text-xs text-muted-foreground text-center leading-relaxed">
              Lexa AI provides legal information for Indian jurisdiction. All analysis is AI-generated and should be verified with a qualified legal professional.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
