'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion'
import { cn } from '@/lib/utils'
import {
  RiScales3Line,
  RiFileListLine,
  RiMapPinLine,
  RiTimeLine,
  RiFileTextLine,
  RiLightbulbLine,
  RiAlertLine,
  RiShieldCheckLine,
  RiInformationLine,
} from 'react-icons/ri'

interface ApplicableSection {
  section_number: string
  section_title: string
  statute: string
  description: string
  relevance: string
  classification: {
    cognizable: boolean
    bailable: boolean
  }
}

interface FilingStep {
  step_number: number
  action: string
  details: string
  timeline: string
  documents_needed: string[]
}

interface LegalAnalysis {
  applicable_sections?: ApplicableSection[]
  summary?: string
  key_observations?: string
}

interface ProceduralGuidance {
  jurisdiction?: { court_type?: string; location_guidance?: string }
  filing_steps?: FilingStep[]
  required_documents?: string[]
  estimated_timeline?: string
  alternative_options?: string
  important_notes?: string
}

interface EmergencyTriageData {
  urgency_level?: string
  is_emergency?: boolean
  emergency_contacts?: { name: string; number: string; description: string }[]
  urgent_remedies?: { remedy: string; description: string; how_to_apply: string }[]
  immediate_actions?: string[]
  safety_assessment?: string
  follow_up_guidance?: string
}

interface LegalAnalysisCardProps {
  responseType?: string
  message?: string
  legalAnalysis?: LegalAnalysis | null
  proceduralGuidance?: ProceduralGuidance | null
  emergencyTriage?: EmergencyTriageData | null
  disclaimer?: string
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-serif font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-serif font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-serif font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm leading-relaxed">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm leading-relaxed">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function getRelevanceStyle(relevance: string | undefined) {
  const r = (relevance ?? '').toLowerCase()
  if (r === 'high') return 'bg-primary text-primary-foreground'
  if (r === 'medium') return 'bg-accent text-accent-foreground'
  return 'bg-secondary text-secondary-foreground'
}

export default function LegalAnalysisCard({
  responseType,
  message,
  legalAnalysis,
  proceduralGuidance,
  emergencyTriage,
  disclaimer,
}: LegalAnalysisCardProps) {
  const sections = Array.isArray(legalAnalysis?.applicable_sections)
    ? legalAnalysis!.applicable_sections
    : []
  const filingSteps = Array.isArray(proceduralGuidance?.filing_steps)
    ? proceduralGuidance!.filing_steps
    : []
  const requiredDocs = Array.isArray(proceduralGuidance?.required_documents)
    ? proceduralGuidance!.required_documents
    : []

  const hasLegalAnalysis = sections.length > 0 || legalAnalysis?.summary || legalAnalysis?.key_observations
  const hasProcedural = filingSteps.length > 0 || proceduralGuidance?.jurisdiction || proceduralGuidance?.estimated_timeline
  const hasElevatedTriage = emergencyTriage && (emergencyTriage?.urgency_level === 'elevated' || emergencyTriage?.urgency_level === 'emergency') && !emergencyTriage?.is_emergency

  const defaultOpen: string[] = []
  if (hasLegalAnalysis) defaultOpen.push('legal-analysis')
  if (hasProcedural) defaultOpen.push('procedural-guidance')

  return (
    <Card className="border-border/40 shadow-md">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <RiScales3Line className="w-5 h-5 text-primary" />
          <CardTitle className="font-serif text-lg tracking-wide">Legal Advisory</CardTitle>
          {responseType && (
            <Badge variant="outline" className="ml-auto text-xs capitalize">{responseType}</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4 pt-0">
        {message && (
          <div className="bg-secondary/40 rounded-lg p-4 border border-border/20">
            {renderMarkdown(message)}
          </div>
        )}

        <Accordion type="multiple" defaultValue={defaultOpen} className="space-y-2">
          {hasLegalAnalysis && (
            <AccordionItem value="legal-analysis" className="border border-border/30 rounded-lg px-4 overflow-hidden">
              <AccordionTrigger className="hover:no-underline py-3">
                <div className="flex items-center gap-2">
                  <RiFileListLine className="w-4 h-4 text-primary" />
                  <span className="font-serif font-semibold text-sm">Applicable Laws & Sections</span>
                  {sections.length > 0 && (
                    <Badge variant="secondary" className="text-[10px] ml-1">{sections.length}</Badge>
                  )}
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4">
                  {sections.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {sections.map((s, i) => (
                        <Badge key={i} className={cn('text-xs', getRelevanceStyle(s?.relevance))}>
                          {s?.statute ?? ''} {s?.section_number ?? ''}
                        </Badge>
                      ))}
                    </div>
                  )}
                  {sections.map((section, i) => (
                    <div key={i} className="bg-background rounded-lg p-3 border border-border/20 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-serif font-semibold text-sm">
                            {section?.statute ?? ''} - Section {section?.section_number ?? ''}
                          </p>
                          <p className="text-xs text-muted-foreground">{section?.section_title ?? ''}</p>
                        </div>
                        <Badge className={cn('text-[10px] shrink-0', getRelevanceStyle(section?.relevance))}>
                          {section?.relevance ?? 'N/A'}
                        </Badge>
                      </div>
                      <p className="text-sm leading-relaxed">{section?.description ?? ''}</p>
                      <div className="flex gap-2">
                        <Badge variant="outline" className={cn('text-[10px]', section?.classification?.cognizable ? 'border-primary/50 text-primary' : 'border-muted-foreground/30')}>
                          {section?.classification?.cognizable ? 'Cognizable' : 'Non-Cognizable'}
                        </Badge>
                        <Badge variant="outline" className={cn('text-[10px]', section?.classification?.bailable ? 'border-accent/50 text-accent' : 'border-destructive/50 text-destructive')}>
                          {section?.classification?.bailable ? 'Bailable' : 'Non-Bailable'}
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {legalAnalysis?.summary && (
                    <div className="space-y-1.5">
                      <h4 className="font-serif font-semibold text-sm flex items-center gap-1.5">
                        <RiLightbulbLine className="w-3.5 h-3.5 text-accent" />
                        Summary
                      </h4>
                      {renderMarkdown(legalAnalysis.summary)}
                    </div>
                  )}
                  {legalAnalysis?.key_observations && (
                    <div className="space-y-1.5">
                      <h4 className="font-serif font-semibold text-sm flex items-center gap-1.5">
                        <RiInformationLine className="w-3.5 h-3.5 text-primary" />
                        Key Observations
                      </h4>
                      {renderMarkdown(legalAnalysis.key_observations)}
                    </div>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>
          )}

          {hasProcedural && (
            <AccordionItem value="procedural-guidance" className="border border-border/30 rounded-lg px-4 overflow-hidden">
              <AccordionTrigger className="hover:no-underline py-3">
                <div className="flex items-center gap-2">
                  <RiMapPinLine className="w-4 h-4 text-primary" />
                  <span className="font-serif font-semibold text-sm">Procedural Guidance</span>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4">
                  {proceduralGuidance?.jurisdiction && (
                    <div className="bg-background rounded-lg p-3 border border-border/20 space-y-1">
                      <h4 className="font-serif font-semibold text-sm flex items-center gap-1.5">
                        <RiMapPinLine className="w-3.5 h-3.5 text-accent" />
                        Jurisdiction
                      </h4>
                      <p className="text-sm"><span className="font-medium">Court: </span>{proceduralGuidance.jurisdiction.court_type ?? ''}</p>
                      <p className="text-sm"><span className="font-medium">Location: </span>{proceduralGuidance.jurisdiction.location_guidance ?? ''}</p>
                    </div>
                  )}

                  {filingSteps.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-serif font-semibold text-sm">Filing Steps</h4>
                      {filingSteps.map((step, i) => (
                        <div key={i} className="bg-background rounded-lg p-3 border border-border/20 space-y-1.5">
                          <div className="flex items-center gap-2">
                            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold shrink-0">{step?.step_number ?? i + 1}</span>
                            <p className="font-semibold text-sm">{step?.action ?? ''}</p>
                          </div>
                          <p className="text-sm leading-relaxed text-muted-foreground ml-8">{step?.details ?? ''}</p>
                          {step?.timeline && (
                            <p className="text-xs text-primary font-medium ml-8 flex items-center gap-1">
                              <RiTimeLine className="w-3 h-3" />
                              {step.timeline}
                            </p>
                          )}
                          {Array.isArray(step?.documents_needed) && step.documents_needed.length > 0 && (
                            <div className="ml-8 flex flex-wrap gap-1 mt-1">
                              {step.documents_needed.map((doc, j) => (
                                <Badge key={j} variant="outline" className="text-[10px]">
                                  <RiFileTextLine className="w-2.5 h-2.5 mr-1" />
                                  {doc}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {requiredDocs.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-serif font-semibold text-sm flex items-center gap-1.5">
                        <RiFileTextLine className="w-3.5 h-3.5 text-primary" />
                        Required Documents
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {requiredDocs.map((doc, i) => (
                          <div key={i} className="flex items-center gap-2 text-sm bg-background rounded p-2 border border-border/20">
                            <RiShieldCheckLine className="w-3.5 h-3.5 text-accent shrink-0" />
                            <span>{doc}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {proceduralGuidance?.estimated_timeline && (
                    <div className="flex items-center gap-2 bg-background rounded-lg p-3 border border-border/20">
                      <RiTimeLine className="w-4 h-4 text-accent shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Estimated Timeline</p>
                        <p className="text-sm font-medium">{proceduralGuidance.estimated_timeline}</p>
                      </div>
                    </div>
                  )}

                  {proceduralGuidance?.alternative_options && (
                    <div className="space-y-1">
                      <h4 className="font-serif font-semibold text-sm">Alternative Options</h4>
                      {renderMarkdown(proceduralGuidance.alternative_options)}
                    </div>
                  )}

                  {proceduralGuidance?.important_notes && (
                    <div className="bg-accent/10 rounded-lg p-3 border border-accent/20 space-y-1">
                      <h4 className="font-serif font-semibold text-sm flex items-center gap-1.5 text-accent">
                        <RiAlertLine className="w-3.5 h-3.5" />
                        Important Notes
                      </h4>
                      {renderMarkdown(proceduralGuidance.important_notes)}
                    </div>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>
          )}

          {hasElevatedTriage && (
            <AccordionItem value="triage" className="border border-accent/30 rounded-lg px-4 overflow-hidden">
              <AccordionTrigger className="hover:no-underline py-3">
                <div className="flex items-center gap-2">
                  <RiAlertLine className="w-4 h-4 text-accent" />
                  <span className="font-serif font-semibold text-sm">Urgency Assessment</span>
                  <Badge className="bg-accent text-accent-foreground text-[10px] ml-1">
                    {emergencyTriage?.urgency_level ?? ''}
                  </Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3">
                  {emergencyTriage?.safety_assessment && (
                    <div className="bg-background rounded-lg p-3 border border-border/20">
                      <p className="text-sm">{emergencyTriage.safety_assessment}</p>
                    </div>
                  )}
                  {emergencyTriage?.follow_up_guidance && (
                    <div className="bg-background rounded-lg p-3 border border-border/20">
                      <h4 className="text-xs font-semibold text-muted-foreground mb-1">Follow-up Guidance</h4>
                      {renderMarkdown(emergencyTriage.follow_up_guidance)}
                    </div>
                  )}
                </div>
              </AccordionContent>
            </AccordionItem>
          )}
        </Accordion>

        {disclaimer && (
          <>
            <Separator className="bg-border/30" />
            <p className="text-xs text-muted-foreground leading-relaxed italic px-1">{disclaimer}</p>
          </>
        )}
      </CardContent>
    </Card>
  )
}
