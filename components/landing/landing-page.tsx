'use client'

import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'

import {
  AlertTriangle,
  ChevronRight,
  FileText,
  Plus,
  Shield,
  Upload,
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

      // Basic validation
      if (!data.version || !data.generalInfo || !data.partA) {
        throw new Error('Invalid draft file format')
      }

      // Store in sessionStorage for the draft page to pick up
      sessionStorage.setItem('whitepaper-draft', text)
      router.push('/draft')
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : 'Failed to import draft file'
      )
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#0a0e17]">
      {/* Gradient background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 left-1/4 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute right-1/4 bottom-0 h-[500px] w-[500px] translate-x-1/2 rounded-full bg-violet-500/10 blur-[100px]" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-white/5 px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-cyan-400 to-violet-500">
              <FileText className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="font-semibold tracking-tight text-white">
                MiCA Whitepaper Generator
              </h1>
              <p className="text-xs text-zinc-500">OTHR Tokens</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
              EU MiCA Compliant
            </span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-16">
        <div className="w-full max-w-3xl text-center">
          {/* Title */}
          <div className="mb-12">
            <h2 className="mb-4 text-4xl font-bold tracking-tight text-white md:text-5xl">
              Create your{' '}
              <span className="bg-gradient-to-r from-cyan-400 to-violet-400 bg-clip-text text-transparent">
                Crypto-Asset
              </span>
              <br />
              White Paper
            </h2>
            <p className="mx-auto max-w-xl text-lg text-zinc-400">
              Generate MiCA-compliant white papers for crypto-assets other than
              asset-referenced tokens or e-money tokens (OTHR).
            </p>
          </div>

          {/* Action cards */}
          <div className="mb-12 grid gap-4 md:grid-cols-2">
            {/* Start new draft */}
            <button
              onClick={handleStartNew}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-8 text-left transition-all hover:border-cyan-500/50 hover:bg-white/10"
            >
              <div className="relative z-10">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-cyan-500/5 ring-1 ring-cyan-500/20">
                  <Plus className="h-7 w-7 text-cyan-400" />
                </div>
                <h3 className="mb-2 text-xl font-semibold text-white">
                  Start New Draft
                </h3>
                <p className="mb-4 text-sm text-zinc-400">
                  Create a new white paper from scratch with guided form fields
                </p>
                <div className="flex items-center text-sm font-medium text-cyan-400 transition-colors group-hover:text-cyan-300">
                  Get started
                  <ChevronRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-cyan-500/5 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
            </button>

            {/* Import draft */}
            <button
              onClick={handleImport}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-8 text-left transition-all hover:border-violet-500/50 hover:bg-white/10"
            >
              <div className="relative z-10">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-violet-500/5 ring-1 ring-violet-500/20">
                  <Upload className="h-7 w-7 text-violet-400" />
                </div>
                <h3 className="mb-2 text-xl font-semibold text-white">
                  Import Draft
                </h3>
                <p className="mb-4 text-sm text-zinc-400">
                  Continue working on a previously saved draft JSON file
                </p>
                <div className="flex items-center text-sm font-medium text-violet-400 transition-colors group-hover:text-violet-300">
                  Choose file
                  <ChevronRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-violet-500/5 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
            </button>
          </div>

          {/* Info badges */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-zinc-500">
            <div className="flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5">
              <Shield className="h-3.5 w-3.5" />
              <span>XHTML + XBRL Export</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1.5">
              <FileText className="h-3.5 w-3.5" />
              <span>ESMA Taxonomy 2025-03-31</span>
            </div>
          </div>
        </div>
      </main>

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
        <DialogContent className="border-zinc-800 bg-zinc-900 text-white sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <AlertTriangle className="h-5 w-5 text-amber-400" />
              Important Disclaimers
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              Please read and accept the following before proceeding.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[400px] space-y-4 overflow-y-auto py-4 text-sm text-zinc-300">
            <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
              <h4 className="mb-2 font-semibold text-amber-400">
                Regulatory Compliance
              </h4>
              <p className="text-zinc-400">
                This tool generates white papers in the format required by the
                Markets in Crypto-Assets Regulation (MiCA). However, using this
                tool does not guarantee regulatory compliance. You are
                responsible for ensuring all information provided is accurate
                and complete.
              </p>
            </div>

            <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-4">
              <h4 className="mb-2 font-semibold text-white">No Legal Advice</h4>
              <p className="text-zinc-400">
                This tool is provided for informational purposes only and does
                not constitute legal, financial, or regulatory advice. Consult
                with qualified professionals before issuing any crypto-asset
                white paper.
              </p>
            </div>

            <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-4">
              <h4 className="mb-2 font-semibold text-white">
                Data Responsibility
              </h4>
              <p className="text-zinc-400">
                All data entered remains in your browser. We do not store or
                transmit your information. You are responsible for securing and
                backing up your draft files.
              </p>
            </div>

            <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-4">
              <h4 className="mb-2 font-semibold text-white">Risk Warning</h4>
              <p className="text-zinc-400">
                Crypto-assets may lose their value in part or in full, may not
                always be transferable, and may not be liquid. Ensure you
                understand the risks involved.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 rounded-lg border border-zinc-700 bg-zinc-800/50 p-4">
            <Checkbox
              id="terms"
              checked={termsAccepted}
              onCheckedChange={(checked) => setTermsAccepted(checked === true)}
              className="mt-0.5 border-zinc-600 data-[state=checked]:border-cyan-500 data-[state=checked]:bg-cyan-500"
            />
            <Label
              htmlFor="terms"
              className="cursor-pointer text-sm leading-relaxed text-zinc-300"
            >
              I have read and understand the disclaimers above. I acknowledge
              that I am responsible for the accuracy of the information I
              provide.
            </Label>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setShowTerms(false)}
              className="border-zinc-700 bg-transparent text-zinc-300 hover:bg-zinc-800 hover:text-white"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAcceptTerms}
              disabled={!termsAccepted}
              className="bg-gradient-to-r from-cyan-500 to-cyan-600 text-white hover:from-cyan-600 hover:to-cyan-700 disabled:opacity-50"
            >
              Accept & Continue
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Import error dialog */}
      <Dialog open={!!importError} onOpenChange={() => setImportError(null)}>
        <DialogContent className="border-zinc-800 bg-zinc-900 text-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-400">
              <AlertTriangle className="h-5 w-5" />
              Import Error
            </DialogTitle>
          </DialogHeader>
          <p className="text-zinc-300">{importError}</p>
          <DialogFooter>
            <Button
              onClick={() => setImportError(null)}
              className="bg-zinc-700 text-white hover:bg-zinc-600"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
