'use client'

import React, { useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { RiSendPlaneLine, RiUser3Line, RiScales3Line, RiMenuLine } from 'react-icons/ri'
import EmergencyBanner from './EmergencyBanner'
import LegalAnalysisCard from './LegalAnalysisCard'
import type { ChatMessage } from './ConsultationHistory'

interface ChatAreaProps {
  messages: ChatMessage[]
  inputValue: string
  onInputChange: (value: string) => void
  onSendMessage: () => void
  loading: boolean
  error: string | null
  onRetry: () => void
  showSampleData: boolean
  onExampleClick: (prompt: string) => void
  onToggleSidebar: () => void
}

const EXAMPLE_PROMPTS = [
  'My landlord is refusing to return my security deposit despite the lease being over for 3 months.',
  'I received a legal notice regarding a property boundary dispute with my neighbor.',
  'I am facing domestic violence and need immediate help and protection.',
  'Someone filed a false FIR against me for a crime I did not commit.',
]

function LoadingSkeleton() {
  return (
    <div className="flex items-start gap-3 max-w-2xl">
      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 shrink-0 mt-1">
        <RiScales3Line className="w-4 h-4 text-primary" />
      </div>
      <Card className="flex-1 border-border/30">
        <CardContent className="p-4 space-y-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            <p className="text-xs text-muted-foreground animate-pulse">Analyzing your case against Indian legal frameworks...</p>
          </div>
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
          <div className="pt-2 space-y-2">
            <Skeleton className="h-20 w-full rounded-lg" />
            <Skeleton className="h-16 w-full rounded-lg" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function ChatArea({
  messages,
  inputValue,
  onInputChange,
  onSendMessage,
  loading,
  error,
  onRetry,
  showSampleData,
  onExampleClick,
  onToggleSidebar,
}: ChatAreaProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, loading])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      onSendMessage()
    }
  }

  const showWelcome = messages.length === 0 && !loading

  return (
    <div className="flex-1 flex flex-col min-w-0 h-full">
      <header className="flex items-center gap-3 px-4 lg:px-6 py-3 border-b border-border/30 bg-card/60 shrink-0">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-md hover:bg-secondary transition-colors"
          aria-label="Toggle sidebar"
        >
          <RiMenuLine className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10">
            <RiScales3Line className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="font-serif text-xl font-semibold tracking-wide">Lexa AI</h1>
            <p className="text-xs text-muted-foreground tracking-wider">Legal Advocate Platform</p>
          </div>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 lg:px-6 py-4">
        {showWelcome && !showSampleData && (
          <div className="flex flex-col items-center justify-center h-full max-w-lg mx-auto text-center py-12">
            <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-6">
              <RiScales3Line className="w-8 h-8 text-primary" />
            </div>
            <h2 className="font-serif text-2xl font-semibold mb-2 tracking-wide">Welcome to Lexa AI</h2>
            <p className="text-muted-foreground text-sm mb-8 leading-relaxed">Your AI-Powered Legal Advocate for Indian Law. Describe your legal situation in detail and receive comprehensive analysis, applicable legal sections, procedural guidance, and emergency assistance.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
              {EXAMPLE_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => onExampleClick(prompt)}
                  className="text-left p-3 bg-card rounded-lg border border-border/30 hover:border-primary/40 hover:bg-secondary/40 transition-all duration-200 text-sm leading-relaxed text-muted-foreground hover:text-foreground"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {showWelcome && showSampleData && (
          <div className="flex flex-col items-center justify-center h-full max-w-lg mx-auto text-center py-12">
            <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-6">
              <RiScales3Line className="w-8 h-8 text-primary" />
            </div>
            <h2 className="font-serif text-2xl font-semibold mb-2 tracking-wide">Welcome to Lexa AI</h2>
            <p className="text-muted-foreground text-sm mb-4 leading-relaxed">Sample data is enabled. Click any example prompt below to see a demonstration of the legal analysis interface.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full">
              {EXAMPLE_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => onExampleClick(prompt)}
                  className="text-left p-3 bg-card rounded-lg border border-border/30 hover:border-primary/40 hover:bg-secondary/40 transition-all duration-200 text-sm leading-relaxed text-muted-foreground hover:text-foreground"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.length > 0 && (
          <div className="space-y-6 max-w-3xl mx-auto">
            {messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div key={msg.id} className="flex items-start gap-3 justify-end">
                    <div className="bg-primary text-primary-foreground rounded-2xl rounded-br-md px-4 py-3 max-w-md">
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                    </div>
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-secondary shrink-0 mt-1">
                      <RiUser3Line className="w-4 h-4 text-secondary-foreground" />
                    </div>
                  </div>
                )
              }

              const parsed = msg.parsedResponse
              return (
                <div key={msg.id} className="flex items-start gap-3 max-w-2xl">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 shrink-0 mt-1">
                    <RiScales3Line className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 space-y-3 min-w-0">
                    {parsed?.emergency_triage?.is_emergency && (
                      <EmergencyBanner triage={parsed?.emergency_triage} />
                    )}
                    <LegalAnalysisCard
                      responseType={parsed?.response_type}
                      message={parsed?.message ?? msg.content}
                      legalAnalysis={parsed?.legal_analysis}
                      proceduralGuidance={parsed?.procedural_guidance}
                      emergencyTriage={parsed?.emergency_triage}
                      disclaimer={parsed?.disclaimer}
                    />
                    <p className="text-[10px] text-muted-foreground px-1">{msg.timestamp}</p>
                  </div>
                </div>
              )
            })}

            {loading && <LoadingSkeleton />}

            {error && (
              <div className="flex items-start gap-3 max-w-2xl">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-destructive/10 shrink-0 mt-1">
                  <RiScales3Line className="w-4 h-4 text-destructive" />
                </div>
                <Card className="flex-1 border-destructive/30">
                  <CardContent className="p-4 space-y-2">
                    <p className="text-sm text-destructive font-medium">Analysis could not be completed</p>
                    <p className="text-xs text-muted-foreground">{error}</p>
                    <Button onClick={onRetry} size="sm" variant="outline" className="mt-2">
                      Retry Analysis
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="shrink-0 px-4 lg:px-6 py-3 border-t border-border/30 bg-card/60">
        <div className="max-w-3xl mx-auto flex items-end gap-3">
          <Textarea
            ref={textareaRef}
            placeholder="Describe your legal situation in detail..."
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
            rows={1}
            className="resize-none min-h-[44px] max-h-[160px] text-sm bg-background border-border/40 focus:border-primary/50"
          />
          <Button
            onClick={onSendMessage}
            disabled={loading || !inputValue.trim()}
            size="icon"
            className="h-11 w-11 shrink-0"
          >
            <RiSendPlaneLine className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  )
}
