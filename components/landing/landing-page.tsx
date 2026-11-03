'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import {
  AlertTriangle,
  ArrowRight,
  FileText,
  FolderOpen,
  Github,
  Handshake,
  Info,
  Layers,
  Scale,
} from 'lucide-react'
import { useTheme } from 'next-themes'

import { Footer } from '@/components/shared/footer'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import {
  isWhitepaperDraft,
  normalizeWhitepaperData,
} from '@/lib/context/whitepaper-context'
import { EXTERNAL_LINKS } from '@/lib/links'
import { PARTNERS } from '@/lib/partners'
import { TOKEN_TYPE_OPTIONS } from '@/lib/token-config'
import type { TokenType } from '@/lib/types/token'

const LightRays = dynamic(() => import('@/components/LightRays'), {
  ssr: false,
})

interface ConsentRecord {
  information: boolean
  specificTerms: boolean
  consentedAt: string
}

// Bumped from `mica-consent` when the two-checkbox flow replaced the three-way
// one — stale records must not satisfy the new gate.
const CONSENT_KEY = 'mica-consent-v2'

function getStoredConsent(): ConsentRecord | null {
  try {
    const stored = localStorage.getItem(CONSENT_KEY)
    if (!stored) return null
    return JSON.parse(stored) as ConsentRecord
  } catch {
    return null
  }
}

function saveConsent(consent: ConsentRecord) {
  localStorage.setItem(CONSENT_KEY, JSON.stringify(consent))
}

/** A pill under the hero. Renders as a link when `href` is supplied. */
function HeroTag({ children, href }: { children: string; href?: string }) {
  const className =
    'inline-flex items-center rounded-md border border-border/60 bg-muted/60 px-2.5 py-1 text-xs font-medium text-muted-foreground dark:border-white/10 dark:bg-white/10 dark:text-blue-200/80'

  if (!href) return <span className={className}>{children}</span>

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${className} hover:border-primary/40 hover:text-foreground cursor-pointer transition-colors dark:hover:text-blue-100`}
    >
      {children}
    </a>
  )
}

function InfoBox({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="border-border bg-card/70 rounded-xl border p-6 backdrop-blur-md dark:border-white/10 dark:bg-black/40">
      <div className="flex items-start gap-3">
        <Icon className="text-primary mt-0.5 h-5 w-5 flex-shrink-0 dark:text-blue-400" />
        <div className="space-y-1">
          <p className="text-foreground text-sm font-medium dark:text-white">
            {title}
          </p>
          <div className="text-muted-foreground text-xs leading-relaxed dark:text-blue-100/60">
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}

/** Partner logos shown above the Open Source box. Configured in lib/partners.ts. */
function PartnersBox() {
  return (
    <div className="border-border bg-card/70 rounded-xl border p-6 backdrop-blur-md dark:border-white/10 dark:bg-black/40">
      <div className="flex items-start gap-3">
        <Handshake className="text-primary mt-0.5 h-5 w-5 flex-shrink-0 dark:text-blue-400" />
        <div className="min-w-0 flex-1 space-y-4">
          <p className="text-foreground text-sm font-medium dark:text-white">
            Need professional support? Find trusted providers.
          </p>
          {PARTNERS.length > 0 && (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {PARTNERS.map((partner) => (
                <li key={partner.name}>
                  <a
                    href={partner.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={partner.name}
                    className="border-border hover:border-primary/40 flex h-16 items-center justify-center rounded-lg border bg-white p-3 transition-colors dark:border-white/10"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={partner.logo}
                      alt={partner.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

const inlineLinkClass =
  'text-primary cursor-pointer underline underline-offset-2 hover:text-primary/80 transition-colors dark:text-blue-400 dark:hover:text-blue-300'

export function LandingPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const pendingTokenTypeRef = useRef<TokenType>('OTHR')
  const { resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [showTokenPicker, setShowTokenPicker] = useState(false)
  const [showTerms, setShowTerms] = useState(false)
  const [informationAccepted, setInformationAccepted] = useState(false)
  const [specificTermsAccepted, setSpecificTermsAccepted] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  // The WebGL rays only read well on a near-black canvas, so light mode gets a
  // static gradient instead of a recoloured shader.
  const showLightRays = mounted && resolvedTheme === 'dark'

  const allAccepted = informationAccepted && specificTermsAccepted

  const startDraft = (tokenType: TokenType) => {
    sessionStorage.removeItem('whitepaper-draft')
    sessionStorage.setItem('whitepaper-token-type', tokenType)
    router.push(`/draft?token=${tokenType}`)
  }

  const handleStartNew = () => {
    setShowTokenPicker(true)
  }

  const handleChooseToken = (tokenType: TokenType) => {
    pendingTokenTypeRef.current = tokenType
    setShowTokenPicker(false)
    const consent = getStoredConsent()
    if (consent?.information && consent?.specificTerms) {
      startDraft(tokenType)
      return
    }
    setShowTerms(true)
  }

  const handleAcceptTerms = () => {
    if (allAccepted) {
      saveConsent({
        information: true,
        specificTerms: true,
        consentedAt: new Date().toISOString(),
      })
      setShowTerms(false)
      startDraft(pendingTokenTypeRef.current)
    }
  }

  const handleImport = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const text = await file.text()
      const data: unknown = JSON.parse(text)

      if (!isWhitepaperDraft(data)) {
        throw new Error('Invalid draft file format')
      }

      sessionStorage.removeItem('whitepaper-token-type')
      sessionStorage.setItem(
        'whitepaper-draft',
        JSON.stringify(normalizeWhitepaperData(data))
      )
      router.push('/draft')
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : 'Failed to import draft file'
      )
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="bg-background relative flex min-h-screen flex-col dark:bg-black">
      {/* Background: animated rays in dark, soft gradient wash in light */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {showLightRays ? (
          <LightRays
            raysOrigin="top-center"
            raysColor="#3B82F6"
            raysSpeed={0.4}
            lightSpread={1.5}
            rayLength={3}
            pulsating={false}
            fadeDistance={1}
            saturation={1}
            followMouse
            mouseInfluence={0.1}
            noiseAmount={0}
            distortion={0}
          />
        ) : (
          <>
            <div className="absolute -top-1/4 left-0 h-[120%] w-full bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,color-mix(in_oklch,var(--primary)_22%,transparent),transparent_70%)]" />
            <div className="absolute right-0 -bottom-1/4 h-[120%] w-full bg-[radial-gradient(ellipse_50%_45%_at_85%_100%,color-mix(in_oklch,var(--primary)_14%,transparent),transparent_70%)]" />
          </>
        )}
      </div>

      {/* Header */}
      <header className="border-border bg-background/60 relative z-10 border-b px-6 py-4 backdrop-blur-md dark:border-white/10 dark:bg-black/30">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary flex h-10 w-10 items-center justify-center rounded-lg dark:bg-blue-500">
              <Scale className="text-primary-foreground h-5 w-5 dark:text-white" />
            </div>
            <div>
              <h1 className="text-foreground text-lg font-semibold tracking-tight dark:text-white">
                MiCA Whitepaper Generator
              </h1>
              <p className="text-muted-foreground text-xs dark:text-blue-200/80">
                MiCA white papers made easy
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="bg-primary/10 text-primary hidden rounded-md px-3 py-1.5 text-xs font-medium sm:inline-flex dark:bg-blue-500/15 dark:text-blue-300">
              EU MiCA Regulation
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-3xl">
          {/* Hero section */}
          <div className="mb-16 text-center">
            <h2 className="text-foreground mb-4 text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl dark:text-white">
              Draft and edit MiCA
              <br />
              <span className="text-primary dark:text-blue-400">
                Crypto-Asset Documentation
              </span>
            </h2>
            <p className="text-muted-foreground mx-auto max-w-xl text-base sm:text-lg dark:text-blue-100/70">
              Your easy way to create structured white papers in line with MiCA
              requirements, with built-in validation and one-click export in the
              required XHTML and XBRL/iXBRL format.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <HeroTag>XHTML + XBRL</HeroTag>
              <HeroTag href={EXTERNAL_LINKS.micaRegulation}>MiCA</HeroTag>
              <HeroTag href={EXTERNAL_LINKS.esmaTaxonomy}>
                ESMA 2025-03-31
              </HeroTag>
            </div>
          </div>

          {/* Action cards */}
          <div className="mb-12 grid gap-6 sm:grid-cols-2">
            {/* Start new draft */}
            <button
              onClick={handleStartNew}
              className="group border-border bg-card/70 hover:border-primary/40 hover:bg-card relative cursor-pointer rounded-xl border p-6 text-left backdrop-blur-md transition-all sm:p-8 dark:border-white/10 dark:bg-black/40 dark:hover:border-blue-400/30 dark:hover:bg-black/50"
            >
              <div className="bg-primary/10 mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg dark:bg-blue-500/15">
                <FileText className="text-primary h-6 w-6 dark:text-blue-400" />
              </div>
              <h3 className="text-foreground mb-2 text-lg font-semibold dark:text-white">
                Create New Document
              </h3>
              <p className="text-muted-foreground mb-6 text-sm dark:text-blue-100/60">
                Start with a blank template and fill in all required sections
                with guided form fields.
              </p>
              <div className="text-primary flex items-center text-sm font-medium dark:text-blue-400">
                Get started
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </button>

            {/* Import draft */}
            <button
              onClick={handleImport}
              className="group border-border bg-card/70 hover:border-primary/40 hover:bg-card relative cursor-pointer rounded-xl border p-6 text-left backdrop-blur-md transition-all sm:p-8 dark:border-white/10 dark:bg-black/40 dark:hover:border-blue-400/30 dark:hover:bg-black/50"
            >
              <div className="bg-muted mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg dark:bg-white/10">
                <FolderOpen className="text-muted-foreground h-6 w-6 dark:text-blue-200/80" />
              </div>
              <h3 className="text-foreground mb-2 text-lg font-semibold dark:text-white">
                Import Existing Draft
              </h3>
              <p className="text-muted-foreground mb-6 text-sm dark:text-blue-100/60">
                Continue working on a previously saved draft by importing your
                JSON file.
              </p>
              <div className="text-muted-foreground group-hover:text-foreground flex items-center text-sm font-medium transition-colors dark:text-blue-200/70 dark:group-hover:text-blue-200">
                Select file
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </button>
          </div>

          {/* Info section */}
          <div className="space-y-4">
            <PartnersBox />

            <InfoBox icon={Github} title="Open Source">
              The MiCA Whitepaper Editor is open source and available on GitHub.
              Inspect the code, submit issues, contribute improvements, or
              self-host your own instance. Find the repo and documentation{' '}
              <a
                href={EXTERNAL_LINKS.repository}
                target="_blank"
                rel="noopener noreferrer"
                className={inlineLinkClass}
              >
                here
              </a>
              .
            </InfoBox>

            <InfoBox icon={Layers} title="Token Categories">
              Create white papers for all three MiCA crypto-asset categories:
              other crypto-assets (OTHR), asset-referenced tokens (ART), and
              e-money tokens (EMT), using the corresponding ESMA table.
            </InfoBox>

            <InfoBox icon={Info} title="Privacy and Confidentiality">
              When using this tool, all data stays locally in your browser. No
              data is transmitted or stored in the tool. Please see the{' '}
              <Link href="/disclaimer" className={inlineLinkClass}>
                Specific Terms &amp; Disclaimers
              </Link>{' '}
              for more information.
            </InfoBox>
          </div>
        </div>
      </main>

      <Footer />

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Token category dialog */}
      <Dialog open={showTokenPicker} onOpenChange={setShowTokenPicker}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Choose the crypto-asset category</DialogTitle>
            <DialogDescription>
              The category determines the ESMA template, required fields, and
              taxonomy used for export.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 py-2 sm:grid-cols-3">
            {TOKEN_TYPE_OPTIONS.map((option) => (
              <button
                key={option.code}
                type="button"
                onClick={() => handleChooseToken(option.code)}
                className="border-border bg-card hover:border-primary/50 hover:bg-primary/5 group cursor-pointer rounded-xl border p-4 text-left transition-colors"
              >
                <div className="mb-4 flex items-center justify-between gap-3">
                  <span className="flex items-center gap-1.5">
                    <span className="bg-primary/10 text-primary rounded-md px-2.5 py-1 font-mono text-sm font-semibold">
                      {option.code}
                    </span>
                    {option.beta && (
                      <span
                        className="rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-amber-700 uppercase dark:text-amber-400"
                        title="This template is still a work in progress"
                      >
                        Beta
                      </span>
                    )}
                  </span>
                  <span className="text-muted-foreground text-xs">
                    ESMA Table {option.tableNumber}
                  </span>
                </div>
                <p className="text-foreground mb-1.5 text-sm font-semibold">
                  {option.name}
                </p>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  {option.description}
                </p>
                <div className="text-primary mt-4 flex items-center text-xs font-medium">
                  Use this template
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Important information dialog */}
      <Dialog open={showTerms} onOpenChange={setShowTerms}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Important Information
            </DialogTitle>
            <DialogDescription>
              Please read and accept the following before proceeding.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[clamp(140px,30vh,350px)] space-y-3 overflow-y-auto py-4 text-sm">
            <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
              <h4 className="mb-1.5 font-semibold text-amber-600 dark:text-amber-400">
                Regulatory Compliance
              </h4>
              <p className="text-muted-foreground mb-2">
                This tool generates crypto-asset white papers in the XHTML+XBRL
                format as specified by the European Securities and Markets
                Authority (ESMA) under the Markets in Crypto-Assets Regulation
                (EU) 2023/1114 (MiCA). Using this tool does not guarantee
                regulatory compliance and regulatory requirements may change
                over time.
              </p>
              <p className="text-muted-foreground">
                It is your sole responsibility to verify that the output meets
                the latest applicable standards and to ensure that all
                information entered into the tool is accurate, complete, and up
                to date.
              </p>
            </div>

            <div className="border-border bg-muted/50 rounded-lg border p-4">
              <h4 className="text-foreground mb-1.5 font-semibold">
                No Legal Advice
              </h4>
              <p className="text-muted-foreground mb-2">
                This tool is provided for informational and formatting purposes
                only. Nothing in this application or its output constitutes
                legal, financial, tax, or regulatory advice.
              </p>
              <p className="text-muted-foreground">
                You should consult with qualified legal and financial
                professionals before issuing, distributing, or submitting any
                white paper to a national competent authority.
              </p>
            </div>

            <div className="border-border bg-muted/50 rounded-lg border p-4">
              <h4 className="text-foreground mb-1.5 font-semibold">
                Data Responsibility
              </h4>
              <p className="text-muted-foreground mb-2">
                All data entered into this tool remains in your browser. No data
                is transmitted to or stored on any external servers. Draft files
                are stored in your browser&apos;s session storage and can be
                exported as JSON files.
              </p>
              <p className="text-muted-foreground">
                You are solely responsible for securing, backing up, and
                managing your draft files.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="border-border bg-muted/50 flex items-start gap-3 rounded-lg border p-4">
              <Checkbox
                id="information"
                checked={informationAccepted}
                onCheckedChange={(checked) =>
                  setInformationAccepted(checked === true)
                }
                className="mt-0.5"
              />
              <Label
                htmlFor="information"
                className="text-muted-foreground cursor-pointer text-sm leading-relaxed"
              >
                I have read and understand the information above. I acknowledge
                and accept that my use of this tool, and any reliance on its
                generated output, is entirely at my own risk and under my sole
                responsibility.
              </Label>
            </div>

            <div className="border-border bg-muted/50 flex items-start gap-3 rounded-lg border p-4">
              <Checkbox
                id="specific-terms"
                checked={specificTermsAccepted}
                onCheckedChange={(checked) =>
                  setSpecificTermsAccepted(checked === true)
                }
                className="mt-0.5"
              />
              <Label
                htmlFor="specific-terms"
                className="text-muted-foreground cursor-pointer text-sm leading-relaxed"
              >
                I have read and agree to the{' '}
                <Link
                  href="/disclaimer"
                  target="_blank"
                  className="text-primary cursor-pointer underline underline-offset-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  Specific Terms &amp; Disclaimers
                </Link>
              </Label>
            </div>
          </div>

          <DialogFooter className="gap-3">
            <Button variant="outline" onClick={() => setShowTerms(false)}>
              Cancel
            </Button>
            <Button onClick={handleAcceptTerms} disabled={!allAccepted}>
              Accept &amp; Continue
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Import error dialog */}
      <Dialog open={!!importError} onOpenChange={() => setImportError(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Import Error
            </DialogTitle>
          </DialogHeader>
          <p className="text-muted-foreground">{importError}</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setImportError(null)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
