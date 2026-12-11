# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

MiCA White Paper Generator: a Next.js web app for drafting EU MiCA (Regulation (EU) 2023/1114) crypto-asset white papers using the templates of Implementing Regulation (EU) 2024/2984, and exporting them as XHTML with inline XBRL against ESMA's MiCA taxonomy 2025-03-31. Three token types: OTHR (Table 2, supported), ART (Table 3, beta) and EMT (Table 4, beta). English-language white papers only.

White paper content never leaves the browser. The only server code is `app/api/feedback/route.ts`, which files optional user feedback as a GitHub issue.

Product name in user-facing copy: "MiCA White Paper Generator" ("white paper" is two words).

## Commands

- `pnpm dev`: dev server (port 3000)
- `pnpm build` / `pnpm start`: production build / serve it
- `pnpm lint`: ESLint
- `pnpm typecheck`: `tsc --noEmit`
- `pnpm test` / `pnpm test:watch`: Vitest
- `pnpm format` / `pnpm format:check`: Prettier (Tailwind class sorting + import sorting)

Node.js 22+, pnpm.

## Tech Stack

- **Next.js 16** (App Router), **React 19**, **TypeScript 6** (strict, no `any`)
- **Tailwind CSS 4** with CSS variables for theming, **shadcn/ui** (Radix UI primitives)
- **next-themes** for light/dark mode
- **Vitest** for unit tests (Node environment by default; add `// @vitest-environment jsdom` for DOM tests)
- **Prettier** with `prettier-plugin-tailwindcss` and `@trivago/prettier-plugin-sort-imports`
- Path alias: `@/*` maps to the project root

## Architecture

### Routes

- `/` (`app/page.tsx`, `components/landing/`): template picker, draft import, consent dialog. Handles `/?consent=required&next=<path>` (`components/landing/consent-redirect.tsx`).
- `/draft` (`app/draft/page.tsx`, `components/draft/`): the editor. Requires a current consent record.
- `/disclaimer`: Specific Terms & Disclaimers (the Tool's privacy notice is its `#privacy` section). `/terms` and `/privacy-policy` are permanent redirects.
- `/api/feedback`: feedback form endpoint (needs `GITHUB_TOKEN`, `GITHUB_REPO`).

### Consent

`lib/consent.ts` (`hasValidConsent`, `saveConsent`, `buildConsentRedirect`, `getSafeNextPath`, `TERMS_VERSION`). The record lives in `localStorage` and is tied to `TERMS_VERSION`; bump it (as a date) when the Specific Terms change materially. The disclaimer page shows it as "Last updated".

### State and storage

- `WhitepaperContext` (`lib/context/whitepaper-context.tsx`): `useReducer` with discriminated-union actions (`SET_DATA`, `UPDATE_SECTION`, `ADD/REMOVE/UPDATE_MANAGEMENT_MEMBER`, `ADD/REMOVE/UPDATE_PROJECT_PERSON`, `UPDATE_VARIANT_FIELD(S)`, `RESET`).
- `WhitepaperData` (`lib/types/whitepaper.ts`) is the single source of truth. OTHR uses the typed section interfaces; ART/EMT store their fields in `variantFields`, described by `lib/token-schemas.ts` (metadata in `lib/token-types.ts`, re-exported by `lib/token-config.ts`; validation in `lib/token-validation.ts`).
- `lib/draft-storage.ts`: `sessionStorage` keys. The landing page hands a new token type (`TOKEN_TYPE_HANDOFF_KEY`) or an imported draft (`DRAFT_HANDOFF_KEY` + `DRAFT_HANDOFF_WARNINGS_KEY`) to `/draft`; `/draft` autosaves to `DRAFT_AUTOSAVE_KEY` (normally discarded when the tab closes, but browsers may restore it with the tab or session). Drafts are saved to disk only as JSON files.
- `lib/draft-io.ts`: `parseDraftJson()` validates and migrates draft files (current `DRAFT_VERSION` 3.0.0; older drafts are migrated by `lib/othr/draft-migration.ts` with readable warnings, newer major versions are rejected). Use it for every import and for the autosave.

### Form

OTHR sections are components in `components/form/sections/` that use `const { data, updateSection, getFieldState } = useWhitepaper()` and bind inputs with `bindField`/`bindRowField` (`lib/othr/form-binding.ts`), which supply the DOM id, the ITS-coded label, the required flag and the validation error. Which OTHR fields apply and are required is defined in `lib/othr/mapping.ts` and `lib/othr/rules.ts`; completion and issues come from `lib/othr/evaluate.ts`. ART/EMT render from their schema in `components/form/regulatory-token-form.tsx`. Field components live in `components/form/fields/`; each renders a focusable element with `id={fieldId}` so export issues can link to it. `components/form/table-of-contents.tsx` shows per-section completion.

### Validation

Pure validators in `lib/validation/validators.ts` return `{ valid: boolean; error?: string }` (LEI with MOD 97-10, email, phone, URL, date, MIC, DTI, number).

### Export

- OTHR pipeline (see `lib/othr/README.md`): `buildTable2Report()` in `lib/othr/facts.ts` maps `WhitepaperData` to typed Table 2 facts and issues; `lib/export/othr-renderer.ts` renders them; `generateXHTML()` in `lib/export/xhtml-generator.ts` is the entry point. Shared iXBRL helpers are in `lib/export/ixbrl.ts`, the context-period rule in `lib/export/reporting-period.ts`.
- `lib/othr/table2-schema.ts` is generated by `scripts/generate-table2-schema.py` from the ESMA taxonomy. Never edit it by hand; regenerate it.
- ART/EMT: `lib/export/regulatory-token-xhtml-generator.ts`.
- `getExportIssues()` (`lib/export/export-issues.ts`) lists what the export dialog shows (OTHR: `buildTable2Report().issues`; ART/EMT: `getRegulatoryExportIssues()`). Exporters throw `ExportError` (`lib/export/errors.ts`) with a user-facing message when no valid file can be produced.
- Checking an export against ESMA's taxonomy and formula rules with Arelle: `scripts/validate-with-arelle.md`.

## Key Patterns

- Write a `*.test.ts` next to every module with pure logic you add or change.
- Avoid `setState` inside `useEffect` (the `react-hooks/set-state-in-effect` rule is on); use `useSyncExternalStore` (`lib/hooks/use-hydrated.ts`) or derive state during render.
- Legal links and labels come from `lib/links.ts` (`LEGAL_LINKS`, `EXTERNAL_LINKS`, `INTERNAL_LINKS`); do not hard-code them.
- User-facing statements about data handling must match the code. If you change what is stored or sent, update `app/disclaimer/page.tsx` and bump `TERMS_VERSION`.
- Do not describe the output as "compliant" or "regulation-ready"; describe what is actually checked.
- The shadcn/ui components in `components/ui/` are third-party code (MIT); see `THIRD_PARTY_NOTICES.md`. List any new vendored code there.
- Links that open a new tab (`target="_blank"`) end with `<span className="sr-only"> (opens in a new tab)</span>`.
- `components/ui/` holds the shadcn/ui primitives, restyled to the cardano.org design system, plus the in-house design-system primitives `tag.tsx` and `status-dot.tsx`. Change them in their files, not by overriding styles externally.
- Design tokens: `app/styles/tokens.css` is a copy of the cips.cardano.org port of the cardano.org tokens and the only file allowed hex colours. The one exception is `BRAND_COLORS` in `lib/site.ts`, for the places that cannot read CSS variables (viewport theme colour, manifest, OG/Twitter image, apple icon). Use the semantic tokens through the Tailwind bridge in `app/globals.css`; the default Tailwind palette is disabled. The landing hero art is static vector CSS in `app/styles/hero-art.css` (plus the grain tile `public/hero/noise.png`, a crop of the Figma noise image); its `--hero-arc-*` colours are the Figma Hero Shape arc colours, which have no token, and are the only other hex values allowed.
