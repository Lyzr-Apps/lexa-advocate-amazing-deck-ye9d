'use client'

import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { RiAlarmWarningLine, RiPhoneLine, RiShieldLine, RiFirstAidKitLine } from 'react-icons/ri'

interface EmergencyContact {
  name: string
  number: string
  description: string
}

interface UrgentRemedy {
  remedy: string
  description: string
  how_to_apply: string
}

interface EmergencyTriageData {
  urgency_level?: string
  is_emergency?: boolean
  emergency_contacts?: EmergencyContact[]
  urgent_remedies?: UrgentRemedy[]
  immediate_actions?: string[]
  safety_assessment?: string
  follow_up_guidance?: string
}

interface EmergencyBannerProps {
  triage: EmergencyTriageData | null | undefined
}

export default function EmergencyBanner({ triage }: EmergencyBannerProps) {
  if (!triage?.is_emergency) return null

  return (
    <Card className="border-2 border-destructive bg-destructive/5 shadow-lg shadow-destructive/10 mb-4">
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-destructive/15">
            <RiAlarmWarningLine className="w-5 h-5 text-destructive" />
          </div>
          <div>
            <h3 className="font-serif font-semibold text-destructive text-lg tracking-wide">Emergency Alert</h3>
            <Badge variant="destructive" className="mt-1">
              {triage?.urgency_level ?? 'Emergency'}
            </Badge>
          </div>
        </div>

        {triage?.safety_assessment && (
          <div className="flex items-start gap-2 bg-destructive/10 rounded-lg p-3">
            <RiShieldLine className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
            <p className="text-sm text-foreground font-medium leading-relaxed">{triage.safety_assessment}</p>
          </div>
        )}

        {Array.isArray(triage?.immediate_actions) && triage.immediate_actions.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-destructive flex items-center gap-2">
              <RiFirstAidKitLine className="w-4 h-4" />
              Immediate Actions Required
            </h4>
            <ul className="space-y-1.5">
              {triage.immediate_actions.map((action, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span className="flex items-center justify-center w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-xs font-bold shrink-0 mt-0.5">{i + 1}</span>
                  <span className="leading-relaxed">{action}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {Array.isArray(triage?.emergency_contacts) && triage.emergency_contacts.length > 0 && (
          <>
            <Separator className="bg-destructive/20" />
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-destructive flex items-center gap-2">
                <RiPhoneLine className="w-4 h-4" />
                Emergency Contacts
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {triage.emergency_contacts.map((contact, i) => (
                  <div key={i} className="flex items-center gap-3 bg-background/60 rounded-lg p-3 border border-destructive/20">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-destructive/15">
                      <RiPhoneLine className="w-4 h-4 text-destructive" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{contact?.name ?? ''}</p>
                      <a href={`tel:${contact?.number ?? ''}`} className="text-sm text-destructive font-mono font-bold hover:underline">{contact?.number ?? ''}</a>
                      <p className="text-xs text-muted-foreground truncate">{contact?.description ?? ''}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {Array.isArray(triage?.urgent_remedies) && triage.urgent_remedies.length > 0 && (
          <>
            <Separator className="bg-destructive/20" />
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-destructive">Urgent Legal Remedies</h4>
              <div className="space-y-2">
                {triage.urgent_remedies.map((remedy, i) => (
                  <div key={i} className="bg-background/60 rounded-lg p-3 border border-destructive/20 space-y-1">
                    <p className="text-sm font-semibold">{remedy?.remedy ?? ''}</p>
                    <p className="text-xs text-muted-foreground">{remedy?.description ?? ''}</p>
                    {remedy?.how_to_apply && (
                      <p className="text-xs text-foreground"><span className="font-medium">How to apply: </span>{remedy.how_to_apply}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {triage?.follow_up_guidance && (
          <div className="bg-destructive/10 rounded-lg p-3">
            <p className="text-sm"><span className="font-semibold text-destructive">Follow-up: </span>{triage.follow_up_guidance}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
