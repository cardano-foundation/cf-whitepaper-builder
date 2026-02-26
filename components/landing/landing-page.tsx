'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'

import {
  AlertTriangle,
  ArrowRight,
  FileText,
  FolderOpen,
  Scale,
  Shield,
} from 'lucide-react'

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

const LightRays = dynamic(() => import('@/components/LightRays'), { ssr: false })

interface ConsentRecord {
  disclaimers: boolean
  privacyPolicy: boolean
  terms: boolean
  consentedAt: string
}

const CONSENT_KEY = 'mica-consent'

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

export function LandingPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [showTerms, setShowTerms] = useState(false)
  const [disclaimersAccepted, setDisclaimersAccepted] = useState(false)
  const [privacyAccepted, setPrivacyAccepted] = useState(false)
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)

  const allAccepted = disclaimersAccepted && privacyAccepted && termsAccepted

  const handleStartNew = () => {
    const consent = getStoredConsent()
    if (consent?.disclaimers && consent?.privacyPolicy && consent?.terms) {
      router.push('/draft')
      return
    }
    setShowTerms(true)
  }

  const handleAcceptTerms = () => {
    if (allAccepted) {
      saveConsent({
        disclaimers: true,
        privacyPolicy: true,
        terms: true,
        consentedAt: new Date().toISOString(),
      })
      setShowTerms(false)
      router.push('/draft')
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
      const data = JSON.parse(text)

      if (!data.version || !data.generalInfo || !data.partA) {
        throw new Error('Invalid draft file format')
      }

      sessionStorage.setItem('whitepaper-draft', text)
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
    <div className="dark relative flex min-h-screen flex-col bg-black">
      {/* Animated light rays background */}
      <div className="pointer-events-none absolute inset-0">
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
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-white/10 bg-black/30 px-6 py-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500">
              <Scale className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-white">
                MiCA Whitepaper Generator
              </h1>
              <p className="text-xs text-blue-200/80">
                Regulatory Compliance Tool
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-md bg-blue-500/15 px-3 py-1.5 text-xs font-medium text-blue-300 sm:inline-flex">
              EU MiCA Compliant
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
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
              Generate Compliant
              <br />
              <span className="text-blue-400">Crypto-Asset Documentation</span>
            </h2>
            <p className="mx-auto max-w-xl text-base text-blue-100/70 sm:text-lg">
              Create MiCA-compliant white papers for tokens other than
              asset-referenced tokens or e-money tokens, ready for regulatory
              submission.
            </p>
          </div>

          {/* Action cards */}
          <div className="mb-12 grid gap-6 sm:grid-cols-2">
            {/* Start new draft */}
            <button
              onClick={handleStartNew}
              className="group relative cursor-pointer rounded-xl border border-white/10 bg-black/40 p-6 text-left backdrop-blur-md transition-all hover:border-blue-400/30 hover:bg-black/50 sm:p-8"
            >
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-blue-500/15">
                <FileText className="h-6 w-6 text-blue-400" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-white">
                Create New Document
              </h3>
              <p className="mb-6 text-sm text-blue-100/60">
                Start with a blank template and fill in all required sections
                with guided form fields.
              </p>
              <div className="flex items-center text-sm font-medium text-blue-400">
                Get started
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </button>

            {/* Import draft */}
            <button
              onClick={handleImport}
              className="group relative cursor-pointer rounded-xl border border-white/10 bg-black/40 p-6 text-left backdrop-blur-md transition-all hover:border-blue-400/30 hover:bg-black/50 sm:p-8"
            >
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-white/10">
                <FolderOpen className="h-6 w-6 text-blue-200/80" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-white">
                Import Existing Draft
              </h3>
              <p className="mb-6 text-sm text-blue-100/60">
                Continue working on a previously saved draft by importing your
                JSON file.
              </p>
              <div className="flex items-center text-sm font-medium text-blue-200/70 group-hover:text-blue-200">
                Select file
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </button>
          </div>

          {/* Info section */}
          <div className="rounded-xl border border-white/10 bg-black/40 p-6 backdrop-blur-md">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <Shield className="mt-0.5 h-5 w-5 flex-shrink-0 text-blue-400" />
                <div>
                  <p className="text-sm font-medium text-white">
                    Data Privacy
                  </p>
                  <p className="text-xs text-blue-100/60">
                    All data stays in your browser. Nothing is transmitted or
                    stored externally.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center rounded-md bg-white/10 px-2.5 py-1 text-xs font-medium text-blue-200/80">
                  XHTML + XBRL
                </span>
                <span className="inline-flex items-center rounded-md bg-white/10 px-2.5 py-1 text-xs font-medium text-blue-200/80">
                  ESMA 2025-03-31
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 border-t border-white/10 bg-black/30 px-6 py-4 backdrop-blur-md">
        <div className="mx-auto max-w-6xl space-y-2 text-center text-xs">
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-blue-200/60">
            <Link
              href="/privacy-policy"
              className="cursor-pointer transition-colors hover:text-blue-200"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="cursor-pointer transition-colors hover:text-blue-200"
            >
              Terms & Conditions
            </Link>
            <Link
              href="/disclaimer"
              className="cursor-pointer transition-colors hover:text-blue-200"
            >
              Disclaimer
            </Link>
          </div>
          <p className="text-blue-200/50">
            This tool generates documents in the format specified by the Markets
            in Crypto-Assets Regulation (MiCA).
          </p>
        </div>
      </footer>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Terms dialog */}
      <Dialog open={showTerms} onOpenChange={setShowTerms}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Important Disclaimers
            </DialogTitle>
            <DialogDescription>
              Please read and accept the following before proceeding.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[350px] space-y-3 overflow-y-auto py-4 text-sm">
            <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
              <h4 className="mb-1.5 font-semibold text-amber-600 dark:text-amber-400">
                Regulatory Compliance
              </h4>
              <p className="text-muted-foreground">
                This tool generates white papers in the format required by MiCA.
                Using this tool does not guarantee regulatory compliance. You
                are responsible for ensuring all information is accurate and
                complete.
              </p>
            </div>

            <div className="border-border bg-muted/50 rounded-lg border p-4">
              <h4 className="text-foreground mb-1.5 font-semibold">
                No Legal Advice
              </h4>
              <p className="text-muted-foreground">
                This tool is provided for informational purposes only. Consult
                with qualified legal and financial professionals before issuing
                any crypto-asset white paper.
              </p>
            </div>

            <div className="border-border bg-muted/50 rounded-lg border p-4">
              <h4 className="text-foreground mb-1.5 font-semibold">
                Data Responsibility
              </h4>
              <p className="text-muted-foreground">
                All data remains in your browser. You are responsible for
                securing and backing up your draft files.
              </p>
            </div>

            <div className="border-border bg-muted/50 rounded-lg border p-4">
              <h4 className="text-foreground mb-1.5 font-semibold">
                Risk Warning
              </h4>
              <p className="text-muted-foreground">
                Crypto-assets may lose value, may not always be transferable,
                and may not be liquid. Ensure you understand the risks involved.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div className="border-border bg-muted/50 flex items-start gap-3 rounded-lg border p-4">
              <Checkbox
                id="disclaimers"
                checked={disclaimersAccepted}
                onCheckedChange={(checked) =>
                  setDisclaimersAccepted(checked === true)
                }
                className="mt-0.5"
              />
              <Label
                htmlFor="disclaimers"
                className="text-muted-foreground cursor-pointer text-sm leading-relaxed"
              >
                I have read and understand the disclaimers above. I acknowledge
                that I am responsible for the accuracy of the information I
                provide.
              </Label>
            </div>

            <div className="border-border bg-muted/50 flex items-start gap-3 rounded-lg border p-4">
              <Checkbox
                id="privacy"
                checked={privacyAccepted}
                onCheckedChange={(checked) =>
                  setPrivacyAccepted(checked === true)
                }
                className="mt-0.5"
              />
              <Label
                htmlFor="privacy"
                className="text-muted-foreground cursor-pointer text-sm leading-relaxed"
              >
                I have read and agree to the{' '}
                <Link
                  href="/privacy-policy"
                  target="_blank"
                  className="text-primary cursor-pointer underline underline-offset-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  Privacy Policy
                </Link>
              </Label>
            </div>

            <div className="border-border bg-muted/50 flex items-start gap-3 rounded-lg border p-4">
              <Checkbox
                id="terms"
                checked={termsAccepted}
                onCheckedChange={(checked) =>
                  setTermsAccepted(checked === true)
                }
                className="mt-0.5"
              />
              <Label
                htmlFor="terms"
                className="text-muted-foreground cursor-pointer text-sm leading-relaxed"
              >
                I have read and agree to the{' '}
                <Link
                  href="/terms"
                  target="_blank"
                  className="text-primary cursor-pointer underline underline-offset-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  Terms and Conditions
                </Link>
              </Label>
            </div>
          </div>

          <DialogFooter className="gap-3">
            <Button variant="outline" onClick={() => setShowTerms(false)}>
              Cancel
            </Button>
            <Button onClick={handleAcceptTerms} disabled={!allAccepted}>
              Accept & Continue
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
