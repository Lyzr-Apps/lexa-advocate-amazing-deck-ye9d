'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import parseLLMJson from '@/lib/jsonParser'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { RiScales3Line } from 'react-icons/ri'
import LoginPage from './sections/LoginPage'
import ConsultationHistory from './sections/ConsultationHistory'
import ChatArea from './sections/ChatArea'
import type { Consultation, ChatMessage } from './sections/ConsultationHistory'

const AGENT_ID = '69a28094a96eb35aa78a9cae'
const STORAGE_KEY = 'lexa-consultations'
const AUTH_KEY = 'lexa-auth'

interface LegalAdvisorResponse {
  response_type?: string
  message?: string
  legal_analysis?: {
    applicable_sections?: {
      section_number: string
      section_title: string
      statute: string
      description: string
      relevance: string
      classification: { cognizable: boolean; bailable: boolean }
    }[]
    summary?: string
    key_observations?: string
  }
  procedural_guidance?: {
    jurisdiction?: { court_type?: string; location_guidance?: string }
    filing_steps?: {
      step_number: number
      action: string
      details: string
      timeline: string
      documents_needed: string[]
    }[]
    required_documents?: string[]
    estimated_timeline?: string
    alternative_options?: string
    important_notes?: string
  }
  emergency_triage?: {
    urgency_level?: string
    is_emergency?: boolean
    emergency_contacts?: { name: string; number: string; description: string }[]
    urgent_remedies?: { remedy: string; description: string; how_to_apply: string }[]
    immediate_actions?: string[]
    safety_assessment?: string
    follow_up_guidance?: string
  }
  disclaimer?: string
}

const SAMPLE_RESPONSE: LegalAdvisorResponse = {
  response_type: 'analysis',
  message: 'Based on your description of the landlord withholding your security deposit, I have identified several applicable legal provisions and procedural steps you can take to recover your deposit.',
  legal_analysis: {
    applicable_sections: [
      {
        section_number: '138',
        section_title: 'Cheating',
        statute: 'Indian Penal Code',
        description: 'If the landlord made false promises regarding deposit return with intent to deceive, this section may apply.',
        relevance: 'medium',
        classification: { cognizable: false, bailable: true },
      },
      {
        section_number: '403',
        section_title: 'Dishonest Misappropriation of Property',
        statute: 'Indian Penal Code',
        description: 'Retention of security deposit that lawfully belongs to the tenant after lease termination.',
        relevance: 'high',
        classification: { cognizable: false, bailable: true },
      },
      {
        section_number: '5',
        section_title: 'Rights of Tenants',
        statute: 'Model Tenancy Act 2021',
        description: 'Security deposit must be refunded within one month of vacating the premises, minus lawful deductions.',
        relevance: 'high',
        classification: { cognizable: false, bailable: true },
      },
    ],
    summary: 'Your case involves potential misappropriation of security deposit by the landlord. The Model Tenancy Act 2021 provides clear timelines for deposit return. Multiple legal remedies are available.',
    key_observations: 'The landlord has exceeded the statutory timeline for returning the deposit. You have strong grounds for both civil and consumer remedies. Documentation of the deposit payment and lease terms will be crucial.',
  },
  procedural_guidance: {
    jurisdiction: {
      court_type: 'Rent Authority / District Consumer Disputes Redressal Forum',
      location_guidance: 'File in the jurisdiction where the rented property is located.',
    },
    filing_steps: [
      {
        step_number: 1,
        action: 'Send a Legal Notice',
        details: 'Draft and send a legal notice through a registered advocate demanding return of the deposit within 15 days.',
        timeline: '1-2 days for drafting, 7 days for delivery',
        documents_needed: ['Rental Agreement', 'Deposit Receipt', 'Communication Records'],
      },
      {
        step_number: 2,
        action: 'File Complaint with Rent Authority',
        details: 'If the landlord does not respond to the legal notice, file a formal complaint with the local Rent Authority.',
        timeline: '3-7 days for filing',
        documents_needed: ['Legal Notice Copy', 'Proof of Delivery', 'Rental Agreement'],
      },
      {
        step_number: 3,
        action: 'Consumer Forum Complaint (Alternative)',
        details: 'File a complaint at the District Consumer Disputes Redressal Forum for deficiency in service.',
        timeline: '1-2 weeks for filing',
        documents_needed: ['Application Form', 'All Supporting Documents', 'Fee Payment'],
      },
    ],
    required_documents: [
      'Original Rental/Lease Agreement',
      'Security Deposit Payment Receipt',
      'Bank Transaction Statement',
      'Communication Records with Landlord',
      'Property Inspection Report (if available)',
      'Legal Notice Copy and Delivery Proof',
    ],
    estimated_timeline: '2-6 months for resolution through Rent Authority; 3-12 months through Consumer Forum',
    alternative_options: 'You can also explore **mediation** through the District Legal Services Authority (DLSA) which offers free legal aid and alternative dispute resolution.',
    important_notes: 'Ensure all communications with the landlord are documented. Avoid making verbal agreements without written confirmation. The limitation period for filing such complaints is typically 3 years.',
  },
  emergency_triage: {
    urgency_level: 'standard',
    is_emergency: false,
    emergency_contacts: [],
    urgent_remedies: [],
    immediate_actions: [],
    safety_assessment: 'This is a civil matter with no immediate safety concerns.',
    follow_up_guidance: 'Proceed with the legal notice first and await the landlord\'s response before escalating.',
  },
  disclaimer: 'This analysis is provided for informational purposes only and does not constitute legal advice. Please consult a qualified legal professional for advice specific to your situation.',
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 8)
}

function loadConsultations(): Consultation[] {
  if (typeof window === 'undefined') return []
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored)
  } catch {}
  return []
}

function saveConsultations(data: Consultation[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {}
}

function deriveTitle(text: string): string {
  const cleaned = text.replace(/\n/g, ' ').trim()
  return cleaned.length > 60 ? cleaned.substring(0, 57) + '...' : cleaned
}

export default function Page() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userName, setUserName] = useState('')
  const [consultations, setConsultations] = useState<Consultation[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [sessionId, setSessionId] = useState<string | undefined>(undefined)
  const [inputValue, setInputValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showSampleData, setShowSampleData] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    setConsultations(loadConsultations())
    try {
      const storedAuth = localStorage.getItem(AUTH_KEY)
      if (storedAuth) {
        const parsed = JSON.parse(storedAuth)
        if (parsed?.name) {
          setIsAuthenticated(true)
          setUserName(parsed.name)
        }
      }
    } catch {}
  }, [])

  const handleLogin = useCallback((name: string) => {
    setIsAuthenticated(true)
    setUserName(name)
    try {
      localStorage.setItem(AUTH_KEY, JSON.stringify({ name, loggedInAt: new Date().toISOString() }))
    } catch {}
  }, [])

  const handleLogout = useCallback(() => {
    setIsAuthenticated(false)
    setUserName('')
    try {
      localStorage.removeItem(AUTH_KEY)
    } catch {}
  }, [])

  useEffect(() => {
    if (mounted) saveConsultations(consultations)
  }, [consultations, mounted])

  const startNewConsultation = useCallback(() => {
    setActiveId(null)
    setMessages([])
    setSessionId(undefined)
    setError(null)
    setInputValue('')
    setSidebarOpen(false)
  }, [])

  const selectConsultation = useCallback((id: string) => {
    const found = consultations.find((c) => c.id === id)
    if (found) {
      setActiveId(id)
      setMessages(found.messages)
      setSessionId(found.sessionId)
      setError(null)
      setSidebarOpen(false)
    }
  }, [consultations])

  const deleteConsultation = useCallback((id: string) => {
    setConsultations((prev) => prev.filter((c) => c.id !== id))
    if (activeId === id) startNewConsultation()
  }, [activeId, startNewConsultation])

  const updateConsultationState = useCallback(
    (consultationId: string, newMessages: ChatMessage[], newSessionId: string, urgency: string) => {
      setConsultations((prev) => {
        const existing = prev.find((c) => c.id === consultationId)
        if (existing) {
          return prev.map((c) =>
            c.id === consultationId
              ? { ...c, messages: newMessages, sessionId: newSessionId, urgencyLevel: urgency || c.urgencyLevel }
              : c
          )
        }
        const firstUserMsg = newMessages.find((m) => m.role === 'user')
        const newConsultation: Consultation = {
          id: consultationId,
          title: firstUserMsg ? deriveTitle(firstUserMsg.content) : 'New Consultation',
          date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
          urgencyLevel: urgency || 'standard',
          messages: newMessages,
          sessionId: newSessionId,
        }
        return [newConsultation, ...prev]
      })
    },
    []
  )

  const sendMessage = useCallback(async () => {
    const text = inputValue.trim()
    if (!text || loading) return

    setError(null)
    setInputValue('')

    const userMsg: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    }

    const newMessages = [...messages, userMsg]
    setMessages(newMessages)

    const consultationId = activeId || generateId()
    if (!activeId) setActiveId(consultationId)

    if (showSampleData) {
      const assistantMsg: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: SAMPLE_RESPONSE.message ?? '',
        parsedResponse: SAMPLE_RESPONSE,
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      }
      const updatedMessages = [...newMessages, assistantMsg]
      setMessages(updatedMessages)
      updateConsultationState(consultationId, updatedMessages, sessionId ?? '', SAMPLE_RESPONSE?.emergency_triage?.urgency_level ?? 'standard')
      return
    }

    setLoading(true)
    setActiveAgentId(AGENT_ID)

    try {
      const result = await callAIAgent(text, AGENT_ID, { session_id: sessionId })

      if (result.success) {
        const newSession = result?.session_id ?? sessionId
        if (newSession) setSessionId(newSession)

        let parsed = result?.response?.result
        if (typeof parsed === 'string') {
          parsed = parseLLMJson(parsed)
        }

        const response: LegalAdvisorResponse = parsed ?? {}

        const assistantMsg: ChatMessage = {
          id: generateId(),
          role: 'assistant',
          content: response?.message ?? result?.response?.message ?? '',
          parsedResponse: response,
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        }

        const updatedMessages = [...newMessages, assistantMsg]
        setMessages(updatedMessages)
        updateConsultationState(consultationId, updatedMessages, newSession ?? '', response?.emergency_triage?.urgency_level ?? 'standard')
      } else {
        setError(result?.error ?? 'Failed to analyze your case. Please try again.')
        updateConsultationState(consultationId, newMessages, sessionId ?? '', 'standard')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error. Please try again.')
      updateConsultationState(consultationId, newMessages, sessionId ?? '', 'standard')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [inputValue, loading, messages, activeId, sessionId, showSampleData, updateConsultationState])

  const handleExampleClick = useCallback((prompt: string) => {
    setInputValue(prompt)
  }, [])

  const handleRetry = useCallback(() => {
    setError(null)
    if (messages.length > 0) {
      const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')
      if (lastUserMsg) {
        setInputValue(lastUserMsg.content)
      }
    }
  }, [messages])

  if (!mounted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex items-center gap-3">
          <RiScales3Line className="w-6 h-6 text-primary animate-pulse" />
          <span className="font-serif text-lg text-foreground">Loading Lexa AI...</span>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <ErrorBoundary>
        <LoginPage onLogin={handleLogin} />
      </ErrorBoundary>
    )
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen h-screen flex bg-background text-foreground overflow-hidden">
        <ConsultationHistory
          consultations={consultations}
          activeConsultationId={activeId}
          onSelectConsultation={selectConsultation}
          onDeleteConsultation={deleteConsultation}
          onNewConsultation={startNewConsultation}
          sidebarOpen={sidebarOpen}
          onCloseSidebar={() => setSidebarOpen(false)}
          userName={userName}
          onLogout={handleLogout}
        />

        <div className="flex-1 flex flex-col min-w-0 relative">
          <div className="absolute top-3 right-4 z-10 flex items-center gap-2">
            <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">
              Sample Data
            </Label>
            <Switch
              id="sample-toggle"
              checked={showSampleData}
              onCheckedChange={setShowSampleData}
            />
          </div>

          <ChatArea
            messages={messages}
            inputValue={inputValue}
            onInputChange={setInputValue}
            onSendMessage={sendMessage}
            loading={loading}
            error={error}
            onRetry={handleRetry}
            showSampleData={showSampleData}
            onExampleClick={handleExampleClick}
            onToggleSidebar={() => setSidebarOpen(true)}
          />
        </div>

        <div className="hidden lg:flex items-center gap-2 fixed bottom-3 right-4 z-10 bg-card/80 backdrop-blur-sm border border-border/30 rounded-full px-3 py-1.5 shadow-sm">
          <div className={cn('w-2 h-2 rounded-full', activeAgentId ? 'bg-accent animate-pulse' : 'bg-muted-foreground/30')} />
          <span className="text-[10px] text-muted-foreground">
            {activeAgentId ? 'Analyzing...' : 'Ready'}
          </span>
          <span className="text-[10px] text-muted-foreground/50 hidden xl:inline">
            Legal Advisor Manager + 3 sub-agents
          </span>
        </div>
      </div>
    </ErrorBoundary>
  )
}
