# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

MiCA Whitepaper Generator — a Next.js web app for generating EU MiCA (Markets in Crypto-Assets Regulation) compliant white papers for "Other Tokens" (OTHR). Fully client-side: all data stays in the user's browser, no backend storage. Exports XHTML+XBRL documents per ESMA 2025-03-31 specification.

## Commands

- `pnpm dev` — dev server (port 3000)
- `pnpm build` — production build
- `pnpm lint` — ESLint (runs `eslint` across the project)
- `pnpm start` — serve production build

No test framework is configured.

## Tech Stack

- **Next.js 16** (App Router), **React 19**, **TypeScript 5** (strict mode)
- **Tailwind CSS 4** with CSS variables for theming, **shadcn/ui** (Radix UI primitives)
- **next-themes** for light/dark mode
- **Prettier** with Tailwind plugin + import sorting (`@trivago/prettier-plugin-sort-imports`)
- **pnpm** package manager
- Path alias: `@/*` maps to project root

## Architecture

### State Management

All form state lives in `WhitepaperContext` (`lib/context/whitepaper-context.tsx`) using `useReducer` with discriminated union actions (`SET_DATA`, `UPDATE_SECTION`, `ADD/REMOVE/UPDATE_MANAGEMENT_MEMBER`, `ADD/REMOVE/UPDATE_PROJECT_PERSON`, `RESET`). The `WhitepaperData` type is the single source of truth.

### Form Structure

12 sections matching MiCA regulation structure: General Info, Summary, Parts A–J. Each section is a component in `components/form/sections/` that reads from and dispatches to the context. Field components in `components/form/fields/` wrap individual input types (text, email, LEI, date, boolean, select, etc.).

### Data Flow

Landing page (`app/page.tsx`) → accept terms → `/draft` page. Drafts persist via sessionStorage within a session, and can be saved/loaded as JSON files. Export generates a single XHTML+XBRL file via `lib/export/xhtml-generator.ts`.

### Types

Master types in `lib/types/whitepaper.ts`: `WhitepaperData` (all 12 section interfaces), `SectionId` union, field type unions, and const enumerations (EU countries, submission types, person types, etc.). Field metadata (required/optional, conditions) in `lib/types/field-definitions.ts`.

### Validation

Pure validator functions in `lib/validation/validators.ts` return `{ valid: boolean; error?: string }`. Includes LEI (ISO 17442 + MOD 97-10 checksum), email (RFC 5321), phone (E.164), URL, date (YYYY-MM-DD), MIC (4 uppercase letters), DTI format, and number validators.

### Export

`generateXHTML()` in `lib/export/xhtml-generator.ts` maps form fields to XBRL taxonomy (`mica:` namespace), generates embedded XBRL contexts, and produces a regulation-ready `.xhtml` file.

## Key Patterns

- Sections use `const { data, updateSection } = useWhitepaper()` to read/write form data
- Management members and project persons are repeatable items managed via dedicated context actions with ID-based tracking
- `TableOfContents` component calculates per-section and total completion via `getSectionStats()`/`getTotalStats()`
- UI components in `components/ui/` are shadcn/ui primitives — modify via their files, not by overriding styles externally
