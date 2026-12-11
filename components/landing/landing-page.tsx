'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Suspense, useRef, useState } from 'react'

import {
  AlertTriangle,
  ArrowRight,
  FileText,
  FolderOpen,
  Github,
  Handshake,
  Info,
  Layers,
} from 'lucide-react'

import { Footer } from '@/components/shared/footer'
import { SiteLockup } from '@/components/shared/site-lockup'
import { ThemeToggle } from '@/components/theme-toggle'
import { Alert } from '@/components/ui/alert'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { StatusPill } from '@/components/ui/status-dot'
import { Tag } from '@/components/ui/tag'
import { hasValidConsent } from '@/lib/consent'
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
import { HeroArt } from './hero-art'

/** What to do once the user has accepted the terms. */
type PendingAction = { kind: 'new'; tokenType: TokenType } | { kind: 'import' }

/**
 * A pill under the hero: DS Tag `muted`, on the opaque page surface instead of
 * the translucent tint so the label keeps AA contrast over the hero art.
 * Renders as a link when `href` is supplied.
 */
function HeroTag({ children, href }: { children: string; href?: string }) {
  if (!href) {
    return (
      <Tag variant="muted" className="bg-background">
        {children}
      </Tag>
    )
  }

  return (
    <Tag
      variant="muted"
      className="bg-background hover:text-foreground"
      asChild
    >
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </Tag>
  )
}

/** Opaque DS card surface shared by the action, partner and info cards. */
const cardSurfaceClass = 'border-border bg-card rounded-xl border'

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
    <div className={cn(cardSurfaceClass, 'p-6')}>
      <div className="flex items-start gap-3">
        <Icon
          className="text-accent-text mt-0.5 size-5 shrink-0"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <p className="text-body text-foreground font-normal">{title}</p>
          <div className="text-body-sm text-muted-foreground">{children}</div>
        </div>
      </div>
    </div>
  )
}

/** Partner logos shown above the Open Source box. Configured in lib/partners.ts. */
function PartnersBox() {
  if (PARTNERS.length === 0) return null

  return (
    <div className={cn(cardSurfaceClass, 'p-6')}>
      <div className="flex items-start gap-3">
        <Handshake
          className="text-accent-text mt-0.5 size-5 shrink-0"
          aria-hidden="true"
        />
        <p className="text-body text-foreground font-normal">
          Need professional support? Find trusted providers.
        </p>
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {PARTNERS.map((partner) => (
          <li key={partner.name}>
            <a
              href={partner.href}
              target="_blank"
              rel="noopener noreferrer"
              title={partner.name}
              className={partnerTileClass}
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

/**
 * Partner logo tile. The logos are made for light backgrounds, so the tile
 * keeps a light surface in both themes: white in Light, Clarity in Dark (the
 * hairline border still separates it from the white card in Light).
 */
const partnerTileClass =
  'border-border flex h-14 items-center justify-center rounded-lg border bg-(--site-white) px-4 transition-colors duration-(--site-duration-fast) ease-site hover:border-accent-text dark:bg-(--site-clarity)'

const inlineLinkClass =
  'text-accent-text cursor-pointer rounded-sm underline decoration-1 underline-offset-2 hover:decoration-2'

/**
 * Action card: a whole-card <button> on the opaque card surface. Its CTA is a
 * pill drawn with buttonVariants (a <span>, since buttons cannot nest) that
 * takes the card's hover through group-hover.
 */
const actionCardClass = cn(
  cardSurfaceClass,
  'group relative flex cursor-pointer flex-col items-start p-6 text-left transition-[border-color,box-shadow] duration-(--site-duration-fast) ease-site hover:border-accent-text hover:shadow-md sm:p-8'
)

/** Id of the shared beta note that the ART and EMT picker cards are described by. */
const TOKEN_BETA_NOTE_ID = 'token-beta-note'

export function LandingPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [showTokenPicker, setShowTokenPicker] = useState(false)
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null)
  const [importError, setImportError] = useState<string | null>(null)
  const [importing, setImporting] = useState(false)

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
    <div className="bg-background relative flex min-h-screen flex-col">
      {/* Header */}
      <header className="border-border bg-background relative z-10 border-b px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <SiteLockup as="h1" />
          <div className="flex shrink-0 items-center gap-3">
            <Tag variant="muted" size="sm" className="hidden sm:inline-flex">
              EU MiCA Regulation
            </Tag>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main content. justify-start keeps the hero at the top of <main>, which
          the hero art offsets (app/styles/hero-art.css) are measured from. */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-start px-6 py-12">
        <HeroArt />
        <div className="relative w-full max-w-3xl">
          {/* Hero section */}
          <div className="mb-16 text-center">
            <h2 className="text-h1 text-foreground mb-6">
              Draft and edit MiCA
              <br />
              <span className="text-accent-text">
                Crypto-Asset Documentation
              </span>
            </h2>
            {/* Primary text, not muted: Slate fails AA on the Light swirl. */}
            <p className="text-body text-foreground mx-auto max-w-xl">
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
              className={actionCardClass}
            >
              <div className="bg-tint-strong text-accent-text mb-4 inline-flex size-12 items-center justify-center rounded-lg">
                <FileText className="size-6" aria-hidden="true" />
              </div>
              <h3 className="text-h5 text-foreground mb-2">
                Create New Document
              </h3>
              <p className="text-body-sm text-muted-foreground mb-6">
                Start with a blank template and fill in all required sections
                with guided form fields.
              </p>
              <span
                className={cn(
                  buttonVariants({ variant: 'default', size: 'sm' }),
                  'mt-auto group-hover:[--state-layer:10%]'
                )}
              >
                Get started
                <ArrowRight aria-hidden="true" />
              </span>
            </button>

            {/* Import draft */}
            <button
              type="button"
              onClick={handleImport}
              disabled={importing}
              aria-busy={importing}
              className={cn(
                actionCardClass,
                'disabled:cursor-wait disabled:opacity-70'
              )}
            >
              <div className="bg-tint-weak text-muted-foreground mb-4 inline-flex size-12 items-center justify-center rounded-lg">
                <FolderOpen className="size-6" aria-hidden="true" />
              </div>
              <h3 className="text-h5 text-foreground mb-2">
                Import Existing Draft
              </h3>
              <p className="text-body-sm text-muted-foreground mb-6">
                Continue working on a previously saved draft by importing your
                JSON file.
              </p>
              <span
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'sm' }),
                  'mt-auto group-hover:[--state-layer:10%]'
                )}
              >
                {importing ? 'Opening draft…' : 'Select file'}
                <ArrowRight aria-hidden="true" />
              </span>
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
                  className="group border-border bg-card hover:border-accent-text hover:bg-tint-weak ease-site flex cursor-pointer flex-col rounded-xl border p-5 text-left transition-colors duration-(--site-duration-fast)"
                >
                  <div className="flex min-h-7 items-center justify-between gap-2">
                    <Tag variant="outline" size="sm" className="font-mono">
                      {option.code}
                    </Tag>
                    {option.beta && (
                      <StatusPill tone="warning" size="sm">
                        Beta
                      </StatusPill>
                    )}
                  </div>
                  <p
                    id={nameId}
                    className="text-body text-foreground mt-4 font-normal"
                  >
                    {option.name}
                    {option.beta && <span className="sr-only"> (beta)</span>}
                  </p>
                  <p className="text-body-xs text-muted-foreground mt-0.5">
                    ESMA Table {option.tableNumber}
                  </p>
                  <p
                    id={descriptionId}
                    className="text-body-sm text-muted-foreground mt-3"
                  >
                    {option.description}
                  </p>
                  <div className="text-body-sm text-accent-text mt-auto flex items-center pt-5 font-normal">
                    Use this template
                    <ArrowRight
                      className="ease-site ml-1.5 size-4 transition-transform duration-(--site-duration-fast) group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              )
            })}
          </div>

          <Alert variant="warning">
            <AlertTriangle aria-hidden="true" />
            <p id={TOKEN_BETA_NOTE_ID} className="text-foreground col-start-2">
              <span className="font-semibold">ART and EMT are in beta.</span>{' '}
              These templates are still being completed and checked. Validate
              every export against ESMA’s MiCA taxonomy and confirm the
              requirements with your national competent authority before filing.
            </p>
          </Alert>

          <p className="text-body-xs text-muted-foreground">
            All templates produce English-language white papers. See the{' '}
            <Link
              href={INTERNAL_LINKS.specificTerms}
              target="_blank"
              className={inlineLinkClass}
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
            {/* Danger on the icon only: the danger colour is not AA as text
                in Light, so the title stays primary text. */}
            <DialogTitle>
              {/* Inline icon: it stays with the text when the title wraps. */}
              <AlertTriangle
                className="text-destructive mr-2 inline-block size-5 align-[-0.15em]"
                aria-hidden="true"
              />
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
