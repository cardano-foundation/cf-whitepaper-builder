'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'

import {
  AlertTriangle,
  ArrowRight,
  FileText,
  FolderOpen,
  Scale,
  Shield,
  Sparkles,
} from 'lucide-react'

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
import { ThemeToggle } from '@/components/theme-toggle'

export function LandingPage() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [showTerms, setShowTerms] = useState(false)
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [importError, setImportError] = useState<string | null>(null)

  const handleStartNew = () => {
    setShowTerms(true)
  }

  const handleAcceptTerms = () => {
    if (termsAccepted) {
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
    <div className="relative flex min-h-screen flex-col bg-background">
      {/* Subtle background pattern */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 left-0 h-full w-full bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
        <div className="absolute -bottom-1/2 right-0 h-full w-full bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-border bg-background/80 px-6 py-4 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Scale className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-foreground">
                MiCA Whitepaper Generator
              </h1>
              <p className="text-xs text-muted-foreground">
                Regulatory Compliance Tool
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-md bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary sm:inline-flex">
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
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm text-muted-foreground">
              <Sparkles className="h-4 w-4 text-primary" />
              <span>OTHR Token White Papers</span>
            </div>
            <h2 className="mb-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl md:text-5xl">
              Generate Compliant
              <br />
              <span className="text-primary">Crypto-Asset Documentation</span>
            </h2>
            <p className="mx-auto max-w-xl text-base text-muted-foreground sm:text-lg">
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
              className="group relative rounded-xl border border-border bg-card p-6 text-left shadow-sm transition-all hover:border-primary/50 hover:shadow-md sm:p-8"
            >
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-card-foreground">
                Create New Document
              </h3>
              <p className="mb-6 text-sm text-muted-foreground">
                Start with a blank template and fill in all required sections
                with guided form fields.
              </p>
              <div className="flex items-center text-sm font-medium text-primary">
                Get started
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </button>

            {/* Import draft */}
            <button
              onClick={handleImport}
              className="group relative rounded-xl border border-border bg-card p-6 text-left shadow-sm transition-all hover:border-primary/50 hover:shadow-md sm:p-8"
            >
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-muted">
                <FolderOpen className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-card-foreground">
                Import Existing Draft
              </h3>
              <p className="mb-6 text-sm text-muted-foreground">
                Continue working on a previously saved draft by importing your
                JSON file.
              </p>
              <div className="flex items-center text-sm font-medium text-muted-foreground group-hover:text-foreground">
                Select file
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </button>
          </div>

          {/* Info section */}
          <div className="rounded-xl border border-border bg-card/50 p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <Shield className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-medium text-card-foreground">
                    Data Privacy
                  </p>
                  <p className="text-xs text-muted-foreground">
                    All data stays in your browser. Nothing is transmitted or
                    stored externally.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                  XHTML + XBRL
                </span>
                <span className="inline-flex items-center rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                  ESMA 2025-03-31
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border px-6 py-4">
        <div className="mx-auto max-w-6xl text-center text-xs text-muted-foreground">
          This tool generates documents in the format specified by the Markets
          in Crypto-Assets Regulation (MiCA).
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

            <div className="rounded-lg border border-border bg-muted/50 p-4">
              <h4 className="mb-1.5 font-semibold text-foreground">
                No Legal Advice
              </h4>
              <p className="text-muted-foreground">
                This tool is provided for informational purposes only. Consult
                with qualified legal and financial professionals before issuing
                any crypto-asset white paper.
              </p>
            </div>

            <div className="rounded-lg border border-border bg-muted/50 p-4">
              <h4 className="mb-1.5 font-semibold text-foreground">
                Data Responsibility
              </h4>
              <p className="text-muted-foreground">
                All data remains in your browser. You are responsible for
                securing and backing up your draft files.
              </p>
            </div>

            <div className="rounded-lg border border-border bg-muted/50 p-4">
              <h4 className="mb-1.5 font-semibold text-foreground">
                Risk Warning
              </h4>
              <p className="text-muted-foreground">
                Crypto-assets may lose value, may not always be transferable,
                and may not be liquid. Ensure you understand the risks involved.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/50 p-4">
            <Checkbox
              id="terms"
              checked={termsAccepted}
              onCheckedChange={(checked) => setTermsAccepted(checked === true)}
              className="mt-0.5"
            />
            <Label
              htmlFor="terms"
              className="cursor-pointer text-sm leading-relaxed text-muted-foreground"
            >
              I have read and understand the disclaimers above. I acknowledge
              that I am responsible for the accuracy of the information I
              provide.
            </Label>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setShowTerms(false)}>
              Cancel
            </Button>
            <Button onClick={handleAcceptTerms} disabled={!termsAccepted}>
              Accept & Continue
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Import error dialog */}
      <Dialog open={!!importError} onOpenChange={() => setImportError(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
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
