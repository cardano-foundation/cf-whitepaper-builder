'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Suspense, useRef, useState, useSyncExternalStore } from 'react'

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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { hasValidConsent } from '@/lib/consent'
import { useHydrated } from '@/lib/hooks/use-hydrated'
import { EXTERNAL_LINKS, INTERNAL_LINKS } from '@/lib/links'
import { PARTNERS } from '@/lib/partners'
import { TOKEN_TYPE_OPTIONS } from '@/lib/token-types'
import type { TokenType } from '@/lib/types/token'
import { cn } from '@/lib/utils'

import { ConsentDialog } from './consent-dialog'
import { ConsentRedirect } from './consent-redirect'
import {
  handOffImportedDraft,
  handOffNewDraft,
  readDraftFile,
} from './draft-handoff'

const LightRays = dynamic(() => import('@/components/LightRays'), {
  ssr: false,
})

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION_QUERY)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => true
  )
}

/** What to do once the user has accepted the terms. */
type PendingAction = { kind: 'new'; tokenType: TokenType } | { kind: 'import' }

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
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

function InfoBox({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{
    className?: string
    'aria-hidden'?: boolean | 'true' | 'false'
  }>
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="border-border bg-card/70 rounded-xl border p-6 backdrop-blur-md dark:border-white/10 dark:bg-black/40">
      <div className="flex items-start gap-3">
        <Icon
          className="text-primary mt-0.5 h-5 w-5 flex-shrink-0 dark:text-blue-400"
          aria-hidden="true"
        />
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
  if (PARTNERS.length === 0) return null

  return (
    <div className="border-border bg-card/70 rounded-xl border p-6 backdrop-blur-md dark:border-white/10 dark:bg-black/40">
      <div className="flex items-start gap-3">
        <Handshake
          className="text-primary mt-0.5 h-5 w-5 flex-shrink-0 dark:text-blue-400"
          aria-hidden="true"
        />
        <p className="text-foreground text-sm font-medium dark:text-white">
          Need professional support? Find trusted providers.
        </p>
      </div>
      {/* One row on wide screens, with each card sized to its logo; an even
          grid on narrow ones. */}
      <ul className="mt-4 flex flex-wrap justify-center gap-2.5 md:flex-nowrap">
        {PARTNERS.map((partner) => (
          <li
            key={partner.name}
            className={cn(
              'w-[calc((100%-0.625rem)/2)] sm:w-[calc((100%-1.25rem)/3)] md:w-auto md:min-w-0 md:flex-1',
              partner.rowClassName
            )}
          >
            <a
              href={partner.href}
              target="_blank"
              rel="noopener noreferrer"
              title={partner.name}
              className="border-border hover:border-primary/40 focus-visible:ring-ring flex h-14 items-center justify-center rounded-lg border bg-white px-4 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:border-white/10 dark:bg-zinc-100 dark:hover:bg-white"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={partner.logo}
                alt={partner.name}
                width={partner.width}
                height={partner.height}
                loading="lazy"
                decoding="async"
                className={cn(
                  'h-auto max-h-full w-auto max-w-full object-contain',
                  partner.logoClassName
                )}
              />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

const inlineLinkClass =
  'text-primary cursor-pointer underline underline-offset-2 hover:text-primary/80 transition-colors dark:text-blue-400 dark:hover:text-blue-300'

/** Id of the shared beta note that the ART and EMT picker cards are described by. */
const TOKEN_BETA_NOTE_ID = 'token-beta-note'

export function LandingPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { resolvedTheme } = useTheme()
  const mounted = useHydrated()
  const prefersReducedMotion = usePrefersReducedMotion()
  const [webglUnavailable, setWebglUnavailable] = useState(false)
  const [showTokenPicker, setShowTokenPicker] = useState(false)
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null)
  const [importError, setImportError] = useState<string | null>(null)
  const [importing, setImporting] = useState(false)

  // The WebGL rays only read well on a near-black canvas, so light mode, users
  // who prefer reduced motion and browsers without WebGL get a static gradient.
  const showLightRays =
    mounted &&
    resolvedTheme === 'dark' &&
    !prefersReducedMotion &&
    !webglUnavailable

  const startDraft = (tokenType: TokenType) => {
    try {
      router.push(handOffNewDraft(sessionStorage, tokenType))
    } catch {
      // Session storage blocked: the token type still travels in the URL.
      router.push(`/draft?token=${tokenType}`)
    }
  }

  const openFilePicker = () => {
    fileInputRef.current?.click()
  }

  const handleChooseToken = (tokenType: TokenType) => {
    setShowTokenPicker(false)
    if (hasValidConsent()) {
      startDraft(tokenType)
      return
    }
    setPendingAction({ kind: 'new', tokenType })
  }

  const handleImport = () => {
    if (hasValidConsent()) {
      openFilePicker()
      return
    }
    setPendingAction({ kind: 'import' })
  }

  const handleConsentAccepted = () => {
    const action = pendingAction
    setPendingAction(null)
    if (!action) return
    if (action.kind === 'new') {
      startDraft(action.tokenType)
    } else {
      // Still inside the Accept click, so the browser allows opening the picker.
      openFilePicker()
    }
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target
    const file = input.files?.[0]
    if (!file) return

    setImporting(true)
    const result = await readDraftFile(file)
    input.value = ''

    if (!result.ok) {
      setImporting(false)
      setImportError(result.error)
      return
    }

    try {
      router.push(
        handOffImportedDraft(sessionStorage, result.data, result.warnings)
      )
    } catch {
      setImporting(false)
      setImportError(
        'Your browser did not allow this draft to be handed to the editor. Allow this site to use storage, or free up space by closing other tabs of this site, and try again.'
      )
    }
  }

  return (
    <div className="bg-background relative flex min-h-screen flex-col dark:bg-black">
      {/* Background: animated rays behind the hero in dark mode, soft gradient wash otherwise */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {showLightRays ? (
          <div className="absolute inset-x-0 top-0 h-[min(100svh,56rem)] [mask-image:linear-gradient(to_bottom,black_60%,transparent)]">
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
              onUnavailable={() => setWebglUnavailable(true)}
            />
          </div>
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
              <Scale
                className="text-primary-foreground h-5 w-5 dark:text-white"
                aria-hidden="true"
              />
            </div>
            <div>
              <h1 className="text-foreground text-lg font-semibold tracking-tight dark:text-white">
                MiCA White Paper Generator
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
              Prepare structured MiCA white papers with guided forms and checks
              for missing or malformed entries, then export them as XHTML with
              inline XBRL for ESMA&apos;s MiCA taxonomy.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <HeroTag>XHTML + XBRL</HeroTag>
              <HeroTag href={EXTERNAL_LINKS.micaRegulation}>MiCA</HeroTag>
              <HeroTag href={EXTERNAL_LINKS.esmaTaxonomy}>
                ESMA 2025-03-31
              </HeroTag>
            </div>
          </div>

          <Suspense fallback={null}>
            <ConsentRedirect />
          </Suspense>

          {/* Action cards */}
          <div className="mb-12 grid gap-6 sm:grid-cols-2">
            {/* Start new draft */}
            <button
              type="button"
              onClick={() => setShowTokenPicker(true)}
              className="group border-border bg-card/70 hover:border-primary/40 hover:bg-card relative cursor-pointer rounded-xl border p-6 text-left backdrop-blur-md transition-all sm:p-8 dark:border-white/10 dark:bg-black/40 dark:hover:border-blue-400/30 dark:hover:bg-black/50"
            >
              <div className="bg-primary/10 mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg dark:bg-blue-500/15">
                <FileText
                  className="text-primary h-6 w-6 dark:text-blue-400"
                  aria-hidden="true"
                />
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
                <ArrowRight
                  className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
            </button>

            {/* Import draft */}
            <button
              type="button"
              onClick={handleImport}
              disabled={importing}
              aria-busy={importing}
              className="group border-border bg-card/70 hover:border-primary/40 hover:bg-card relative cursor-pointer rounded-xl border p-6 text-left backdrop-blur-md transition-all disabled:cursor-wait disabled:opacity-70 sm:p-8 dark:border-white/10 dark:bg-black/40 dark:hover:border-blue-400/30 dark:hover:bg-black/50"
            >
              <div className="bg-muted mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg dark:bg-white/10">
                <FolderOpen
                  className="text-muted-foreground h-6 w-6 dark:text-blue-200/80"
                  aria-hidden="true"
                />
              </div>
              <h3 className="text-foreground mb-2 text-lg font-semibold dark:text-white">
                Import Existing Draft
              </h3>
              <p className="text-muted-foreground mb-6 text-sm dark:text-blue-100/60">
                Continue working on a previously saved draft by importing your
                JSON file.
              </p>
              <div className="text-muted-foreground group-hover:text-foreground flex items-center text-sm font-medium transition-colors dark:text-blue-200/70 dark:group-hover:text-blue-200">
                {importing ? 'Opening draft…' : 'Select file'}
                <ArrowRight
                  className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
            </button>
          </div>

          {/* Info section */}
          <div className="space-y-4">
            <PartnersBox />

            <InfoBox icon={Github} title="Open Source">
              The MiCA White Paper Generator is open source and available on
              GitHub. Inspect the code, submit issues, contribute improvements,
              or self-host your own instance. Find the repo and documentation{' '}
              <a
                href={EXTERNAL_LINKS.repository}
                target="_blank"
                rel="noopener noreferrer"
                className={inlineLinkClass}
              >
                here
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              .
            </InfoBox>

            <InfoBox icon={Layers} title="Token Categories">
              Create white papers for other crypto-assets (OTHR, ESMA Table 2).
              Templates for asset-referenced tokens (ART, Table 3) and e-money
              tokens (EMT, Table 4) are in beta, so check their exports with
              particular care. All templates produce English-language white
              papers.
            </InfoBox>

            <InfoBox icon={Info} title="Privacy and Confidentiality">
              Your white paper content stays in your browser and is not sent to
              a server. It is kept in this browser tab, which normally discards
              it when the tab is closed; save a JSON file to keep your draft.
              The optional feedback form sends what you write in it to our
              server. See the{' '}
              <Link
                href={INTERNAL_LINKS.toolPrivacy}
                className={inlineLinkClass}
              >
                Specific Terms &amp; Disclaimers
              </Link>{' '}
              for details.
            </InfoBox>
          </div>
        </div>
      </main>

      <Footer />

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFileChange}
        className="hidden"
        tabIndex={-1}
        aria-hidden="true"
      />

      {/* Token category dialog */}
      <Dialog open={showTokenPicker} onOpenChange={setShowTokenPicker}>
        <DialogContent className="max-h-[calc(100dvh-2rem)] gap-5 overflow-y-auto sm:max-w-3xl">
          <DialogHeader className="pr-6 text-left">
            <DialogTitle>Choose the crypto-asset category</DialogTitle>
            <DialogDescription>
              The category determines the ESMA template, required fields, and
              taxonomy used for export.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-3 sm:grid-cols-3">
            {TOKEN_TYPE_OPTIONS.map((option) => {
              const nameId = `token-option-${option.code}-name`
              const descriptionId = `token-option-${option.code}-description`
              return (
                <button
                  key={option.code}
                  type="button"
                  onClick={() => handleChooseToken(option.code)}
                  aria-labelledby={nameId}
                  aria-describedby={
                    option.beta
                      ? `${descriptionId} ${TOKEN_BETA_NOTE_ID}`
                      : descriptionId
                  }
                  className="border-border bg-card hover:border-primary/50 hover:bg-primary/5 focus-visible:ring-ring group flex cursor-pointer flex-col rounded-xl border p-5 text-left transition-colors outline-none focus-visible:ring-2"
                >
                  <div className="flex h-7 items-center justify-between gap-2">
                    <span className="bg-primary/10 text-primary rounded-md px-2 py-1 font-mono text-xs leading-none font-semibold tracking-wide">
                      {option.code}
                    </span>
                    {option.beta && (
                      <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] leading-4 font-medium text-amber-800 dark:text-amber-300">
                        Beta
                      </span>
                    )}
                  </div>
                  <p
                    id={nameId}
                    className="text-foreground mt-4 text-base leading-snug font-semibold"
                  >
                    {option.name}
                    {option.beta && <span className="sr-only"> (beta)</span>}
                  </p>
                  <p className="text-muted-foreground mt-0.5 text-xs">
                    ESMA Table {option.tableNumber}
                  </p>
                  <p
                    id={descriptionId}
                    className="text-muted-foreground mt-3 text-sm leading-relaxed"
                  >
                    {option.description}
                  </p>
                  <div className="text-primary mt-auto flex items-center pt-5 text-sm font-medium">
                    Use this template
                    <ArrowRight
                      className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              )
            })}
          </div>

          <div className="flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3.5">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-700 dark:text-amber-300"
              aria-hidden="true"
            />
            <p
              id={TOKEN_BETA_NOTE_ID}
              className="text-xs leading-relaxed text-amber-900 dark:text-amber-100/90"
            >
              <span className="font-semibold">ART and EMT are in beta.</span>{' '}
              These templates are still being completed and checked. Validate
              every export against ESMA’s MiCA taxonomy and confirm the
              requirements with your national competent authority before filing.
            </p>
          </div>

          <p className="text-muted-foreground text-xs leading-relaxed">
            All templates produce English-language white papers. See the{' '}
            <Link
              href={INTERNAL_LINKS.specificTerms}
              target="_blank"
              className="text-primary underline underline-offset-2"
            >
              Specific Terms &amp; Disclaimers
              <span className="sr-only"> (opens in a new tab)</span>
            </Link>{' '}
            for what beta means and the language rules.
          </p>
        </DialogContent>
      </Dialog>

      {/* Important information dialog for "Create New Document" and "Import Existing Draft" */}
      <ConsentDialog
        open={pendingAction !== null}
        onAccepted={handleConsentAccepted}
        onCancel={() => setPendingAction(null)}
      />

      {/* Import error dialog */}
      <Dialog
        open={importError !== null}
        onOpenChange={(open) => {
          if (!open) setImportError(null)
        }}
      >
        <DialogContent className="sm:max-w-md" role="alertdialog">
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              Import Error
            </DialogTitle>
            <DialogDescription>{importError}</DialogDescription>
          </DialogHeader>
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
