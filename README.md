# MiCA White Paper Generator

A web application for drafting crypto-asset white papers under the EU Markets
in Crypto-Assets Regulation ((EU) 2023/1114, "MiCA") and exporting them as
XHTML with inline XBRL (iXBRL) tagged against ESMA's MiCA taxonomy
(version 2025-03-31).

The form follows the templates in Commission Implementing Regulation (EU)
2024/2984. Everything happens in the browser: white paper content is never
sent to a server.

## What it does

- Guided forms for the white paper sections of each template, with help text
  and the mandatory statements filled in for you.
- Checks for missing required fields and for malformed entries such as LEIs
  (ISO 17442 with checksum), dates, e-mail addresses, phone numbers, URLs,
  MIC and DTI codes, and numbers.
- Export to a single `.xhtml` file with inline XBRL, ready for you to validate
  and file.
- Save and re-import drafts as JSON files. The draft you are working on is
  autosaved to the session storage of the current tab, so a reload does not
  lose it; the browser normally discards it when the tab is closed.

## What it does not do

- It does not give legal or regulatory advice, and a complete form or a clean
  export does not mean that a white paper complies with MiCA.
- It does not file anything with a national competent authority (NCA). Check
  your NCA's submission channel and packaging rules (some expect a `.zip`, and
  accompanying documents such as the Article 8 items are separate).
- It does not run the full XBRL validation of ESMA's taxonomy in the browser.
  Validate every export with an XBRL validator before filing (see
  [Validating exports](#validating-exports)).
- It produces **English-language white papers only**. Headings, labels and
  mandatory statements are in English and the export declares `xml:lang="en"`.
- It does not store drafts on a server or sync them between devices.

## Token types

| Code | Category                                                    | ESMA table | Status    |
| ---- | ----------------------------------------------------------- | ---------- | --------- |
| OTHR | Crypto-assets other than asset-referenced or e-money tokens | Table 2    | Supported |
| ART  | Asset-referenced tokens                                     | Table 3    | Beta      |
| EMT  | E-money tokens                                              | Table 4    | Beta      |

Beta means the template is still being completed and checked and may contain
errors or omissions in its fields, statements or XBRL tagging. Validate every
ART and EMT export against the taxonomy and confirm the requirements with your
NCA before filing.

## Getting started

Supported browsers: current versions of Chrome, Edge, Firefox and Safari
(Safari 16.4 or later; the styles need the browser features Tailwind CSS 4
relies on). JavaScript is required.

Requirements: Node.js 22 or later and pnpm (the version is pinned in
`package.json` under `packageManager`; `corepack enable` installs it).

```bash
pnpm install
cp .env.example .env.local   # only needed for the feedback form
pnpm dev                     # http://localhost:3000
```

### Scripts

| Command          | What it does                                |
| ---------------- | ------------------------------------------- |
| `pnpm dev`       | Development server on port 3000             |
| `pnpm build`     | Production build                            |
| `pnpm start`     | Serve the production build                  |
| `pnpm lint`      | ESLint                                      |
| `pnpm typecheck` | TypeScript (`tsc --noEmit`, strict mode)    |
| `pnpm test`      | Unit tests with Vitest (`pnpm test:watch`)  |
| `pnpm format`    | Format with Prettier (`format:check` in CI) |

### Environment variables

| Variable               | Used by                   | Notes                                                                                                                                                                                                                                                                                                                                    |
| ---------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GITHUB_TOKEN`         | `/api/feedback` (server)  | Fine-grained personal access token with **Issues: read and write** on the feedback repository only, and no other permissions. Never expose it to the client.                                                                                                                                                                             |
| `GITHUB_REPO`          | `/api/feedback` (server)  | `owner/name` of the repository that receives feedback issues. The form collects only a feedback type and a message, but people can still type personal data into the message, which matters if the repository is public.                                                                                                                 |
| `NEXT_PUBLIC_SITE_URL` | Metadata, sitemap, robots | Public origin of the deployment, e.g. `https://example.org` (no trailing slash). Used for canonical URLs and Open Graph images. Required for self-hosted production builds: without it the build logs a warning, is marked noindex, and canonical/Open Graph URLs fall back to `http://localhost:3000`. Not needed on Vercel production. |

Without `GITHUB_TOKEN` and `GITHUB_REPO` the app works normally; only the
feedback form cannot be sent.

## How it works

- **Next.js 16 App Router, React 19, TypeScript (strict), Tailwind CSS 4,
  shadcn/ui** (Radix primitives in `components/ui/`).
- **Routes:** `/` landing page (template picker, draft import, consent
  dialog), `/draft` editor, `/disclaimer` Specific Terms & Disclaimers,
  `/api/feedback` the only server endpoint. `/terms` and `/privacy-policy`
  redirect to the governing documents.
- **Consent:** `lib/consent.ts` stores the acceptance of the terms in
  `localStorage` together with `TERMS_VERSION`. `/draft` sends visitors
  without a current record to `/?consent=required&next=…`, where the landing
  page asks for consent and then continues.
- **State:** `lib/context/whitepaper-context.tsx` holds the draft in a
  `useReducer` store. `WhitepaperData` in `lib/types/whitepaper.ts` is the
  single source of truth for OTHR; ART and EMT use the field schemas in
  `lib/token-schemas.ts` (`lib/token-config.ts`, `lib/token-types.ts`).
- **Storage:** `lib/draft-storage.ts` lists the `sessionStorage` keys (import
  hand-off from the landing page to `/draft`, autosave) and the `localStorage`
  key of the dismissible one-time notice. Everything stored in the browser
  must be listed in the privacy section of `app/disclaimer/page.tsx`. Drafts are parsed and
  migrated by `parseDraftJson()` in `lib/draft-io.ts`.
- **Validation:** pure validators in `lib/validation/validators.ts` return
  `{ valid, error? }`.

### OTHR export pipeline

```
WhitepaperData ──evaluateOthr()──▶ evaluation ──buildTable2Report()──▶ Table2Report ──render──▶ .xhtml
 (form state)     lib/othr/evaluate.ts           lib/othr/facts.ts      {meta, facts,  lib/export/othr-renderer.ts
                                                                         issues}
```

- `lib/othr/table2-schema.ts` is **generated** from ESMA's taxonomy and is the
  single source of truth for concept names, labels, data types, period types,
  enumeration members, typed dimensions and ESMA's own validation messages.
  Never edit it by hand.
- `lib/othr/mapping.ts` maps every reportable Table 2 concept to the form
  data; `lib/othr/rules.ts` holds the conditions and requirements (mirroring
  ESMA's validation rules); `lib/othr/evaluate.ts` evaluates a draft once for
  the form state, the completion counts and the export.
- `lib/othr/facts.ts` turns the evaluation into typed facts plus the list of
  issues shown in the export dialog (`lib/export/export-issues.ts`).
- `lib/export/othr-renderer.ts` decides how it is written: contexts, units,
  ids, hidden enumeration facts and the human-readable layout.
  `lib/export/xhtml-generator.ts` is the entry point used by the editor.
- `lib/export/reporting-period.ts` holds the context-period convention shared
  with the ART/EMT exporter (`lib/export/regulatory-token-xhtml-generator.ts`).

See `lib/othr/README.md` for details.

### Regenerating the taxonomy schema

When ESMA publishes a new taxonomy, download the package from
[ESMA's MiCA taxonomy page](https://www.esma.europa.eu/document/mica-taxonomy-2025),
unzip it and run:

```bash
python3 -I scripts/generate-table2-schema.py \
  <unzipped>/www.esma.europa.eu/taxonomy/mica/2025-03-31 \
  > lib/othr/table2-schema.ts
pnpm format && pnpm typecheck && pnpm test
```

Review the diff: new or renamed concepts need matching changes in
`lib/othr/mapping.ts` and the form (`lib/othr/mapping.test.ts` fails until
every reportable concept is mapped).

## Testing

```bash
pnpm test        # unit tests (*.test.ts next to each module)
pnpm typecheck
pnpm lint
```

Vitest runs in a Node environment by default; a test that needs the DOM
starts with `// @vitest-environment jsdom`.

### Validating exports

The unit tests check the structure of the export (including realistic
end-to-end fixtures in `lib/export/__fixtures__/`), but the authoritative
check is ESMA's taxonomy with its formula rules. You can run it locally
with [Arelle](https://arelle.org) (optional). Keep the virtual environment, the
taxonomy package and the exports outside the repository: the script writes a
`<file>.arelle.log` next to each export, and a virtual environment inside the
repository would be picked up by `pnpm format:check` and `pnpm lint`.

```bash
python3 -m venv ~/.venvs/arelle && ~/.venvs/arelle/bin/pip install arelle-release
# Download mica_taxonomy_2025.zip from ESMA's MiCA taxonomy page, then:
ARELLE="$HOME/.venvs/arelle/bin/python -m arelle.CntlrCmdLine" \
  scripts/validate-with-arelle.sh ~/Downloads/mica_taxonomy_2025.zip ~/mica-exports/my-export.xhtml
```

`scripts/validate-with-arelle.md` explains how to validate the regression
fixtures and what result to expect.

Validate every export this way, or with your filing agent's validator, before
submitting it.

## Deployment

The app is a standard Next.js project and is deployed on Vercel. Only
`/api/feedback` runs server-side; every other page is static. `vercel.json`
runs that function in the EU (`fra1`, Frankfurt).

Before going live, check the platform settings that cannot live in the
repository:

- Set `GITHUB_TOKEN`, `GITHUB_REPO` and `NEXT_PUBLIC_SITE_URL` for
  Production (and Preview, if previews should send feedback; otherwise leave
  the token unset there).
- Decide who may read the repository in `GITHUB_REPO`. The feedback form
  collects only a feedback type and a message, and tells people that issues
  may be publicly visible, but a message can still contain personal data.
- Protect preview deployments (Vercel Deployment Protection) so drafts of the
  site are not indexed.
- Confirm that no analytics or other third-party scripts are enabled in the
  hosting dashboard. The Specific Terms & Disclaimers state that none are used.
- On release day, set `OTHR_EXPORT_FIX_RELEASE_DATE` in `lib/draft-storage.ts`
  to the actual deploy date.
- If the deployment's data handling changes (new hosting region, logging,
  analytics), update `app/disclaimer/page.tsx` and bump `TERMS_VERSION` in
  `lib/consent.ts` so users accept the new terms.

## Legal

Use of the hosted tool is governed by the Cardano Foundation Terms &
Conditions and the [Specific Terms & Disclaimers](app/disclaimer/page.tsx).

The source code is licensed under the [Apache License 2.0](LICENSE), except
for the third-party material listed in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md): vendored code that keeps its
own licence, the partner logos, and the schema generated from ESMA's taxonomy.
