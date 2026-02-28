'use client'

import React, { useState } from 'react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { RiSearchLine, RiDeleteBinLine, RiChat3Line, RiCloseLine, RiLogoutBoxRLine, RiUserLine } from 'react-icons/ri'

export interface Consultation {
  id: string
  title: string
  date: string
  urgencyLevel: string
  messages: ChatMessage[]
  sessionId: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  parsedResponse?: any
  timestamp: string
}

interface ConsultationHistoryProps {
  consultations: Consultation[]
  activeConsultationId: string | null
  onSelectConsultation: (id: string) => void
  onDeleteConsultation: (id: string) => void
  onNewConsultation: () => void
  sidebarOpen: boolean
  onCloseSidebar: () => void
  userName?: string
  onLogout?: () => void
}

function getUrgencyColor(level: string | undefined): string {
  const l = (level ?? '').toLowerCase()
  if (l === 'emergency') return 'bg-destructive text-destructive-foreground'
  if (l === 'elevated') return 'bg-accent text-accent-foreground'
  return 'bg-secondary text-secondary-foreground'
}

export default function ConsultationHistory({
  consultations,
  activeConsultationId,
  onSelectConsultation,
  onDeleteConsultation,
  onNewConsultation,
  sidebarOpen,
  onCloseSidebar,
  userName,
  onLogout,
}: ConsultationHistoryProps) {
  const [search, setSearch] = useState('')

  const filtered = consultations.filter((c) =>
    (c?.title ?? '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <>
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/30 z-30 lg:hidden" onClick={onCloseSidebar} />
      )}
      <aside
        className={cn(
          'fixed lg:relative z-40 lg:z-auto top-0 left-0 h-full w-80 bg-card border-r border-border/40 flex flex-col transition-transform duration-300',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-base font-semibold tracking-wide">History</h2>
            <button
              onClick={onCloseSidebar}
              className="lg:hidden p-1.5 rounded-md hover:bg-secondary transition-colors"
              aria-label="Close sidebar"
            >
              <RiCloseLine className="w-5 h-5" />
            </button>
          </div>
          <div className="relative">
            <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search consultations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9 text-sm bg-secondary/50 border-border/30"
            />
          </div>
          <Button onClick={onNewConsultation} className="w-full h-9 text-sm font-medium" size="sm">
            New Consultation
          </Button>
        </div>
        <Separator className="bg-border/30" />
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {filtered.length === 0 && (
              <div className="text-center py-8 px-4">
                <RiChat3Line className="w-8 h-8 mx-auto text-muted-foreground/50 mb-2" />
                <p className="text-sm text-muted-foreground">
                  {search ? 'No matching consultations' : 'No consultations yet'}
                </p>
              </div>
            )}
            {filtered.map((c) => (
              <div
                key={c.id}
                className={cn(
                  'group flex items-start gap-2 p-3 rounded-lg cursor-pointer transition-all duration-200 hover:bg-secondary/60',
                  activeConsultationId === c.id && 'bg-secondary border border-primary/20'
                )}
                onClick={() => onSelectConsultation(c.id)}
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate leading-snug">{c?.title ?? 'Untitled'}</p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-xs text-muted-foreground">{c?.date ?? ''}</span>
                    {c?.urgencyLevel && c.urgencyLevel !== 'standard' && (
                      <Badge className={cn('text-[10px] px-1.5 py-0', getUrgencyColor(c.urgencyLevel))}>
                        {c.urgencyLevel}
                      </Badge>
                    )}
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onDeleteConsultation(c.id)
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-destructive/10 transition-all"
                  aria-label="Delete consultation"
                >
                  <RiDeleteBinLine className="w-3.5 h-3.5 text-destructive/70" />
                </button>
              </div>
            ))}
          </div>
        </ScrollArea>
        <div className="p-3 border-t border-border/30 space-y-2">
          {userName && (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="flex items-center justify-center w-7 h-7 rounded-full bg-primary/10 shrink-0">
                  <RiUserLine className="w-3.5 h-3.5 text-primary" />
                </div>
                <span className="text-xs font-medium truncate">{userName}</span>
              </div>
              {onLogout && (
                <button
                  onClick={onLogout}
                  className="p-1.5 rounded-md hover:bg-destructive/10 transition-colors shrink-0"
                  aria-label="Sign out"
                  title="Sign out"
                >
                  <RiLogoutBoxRLine className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                </button>
              )}
            </div>
          )}
          <p className="text-[10px] text-muted-foreground text-center leading-relaxed">
            Consultations stored locally on your device
          </p>
        </div>
      </aside>
    </>
  )
}
