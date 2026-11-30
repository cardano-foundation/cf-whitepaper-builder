# OTHR (Table 2) export pipeline

```
WhitepaperData ──evaluateOthr()──▶ OthrEvaluation ──buildTable2Report()──▶ Table2Report ──renderTable2Xhtml()──▶ .xhtml
 (form state)     lib/othr/evaluate.ts               lib/othr/facts.ts    {meta, facts,     lib/export/othr-renderer.ts
                                                                          issues}
```

## Files

- `table2-schema.ts` is generated from ESMA's taxonomy by
  `scripts/generate-table2-schema.py` (`TABLE2_NODES`: all 283 nodes, 226
  reportable; `TABLE2_ASSERTIONS`: ESMA's 211 validation rules). Never edit it
  by hand.
- `types.ts` is the contract between the data model and the renderer.
- `mapping.ts` (`TABLE2_MAPPING`) maps **every** reportable Table 2 concept to
  its source in the form data exactly once; there are no "not collected"
  entries. Each entry names the source path (or row field of a repeatable
  table), the applicability condition and the requirement, tied to an ESMA
  assertion id. `mapping.test.ts` fails on an unmapped, duplicate or unknown
  qname, a data-type or typed-axis mismatch, and on any ESMA assertion that is
  neither used by a rule nor listed with the reason it holds by construction.
- `rules.ts` holds the applicability conditions (`reportsPartA/B/C`,
  `isOfferToPublic`, `isAdmissionToTrading`, `exceedsEnergyThreshold`) and the
  requirement rules. Requirements mirror ESMA's formula linkbase: an ERROR
  assertion makes a field required, a WARNING assertion makes it recommended.
  `APP_RULES` lists the rules that come from the regulation or the app rather
  than from ESMA's linkbase, with their source (for example the 500,000 kWh
  threshold of Delegated Regulation (EU) 2025/422, Art. 4(2)).
- `evaluate.ts` is the single evaluation of a draft. Facts, issues, completion
  counts (`getCompletionStats`) and the per-field form state
  (`getFieldState`: applies / required / recommended / error) all come from
  it, so the form, the progress bars, the export dialog and the export cannot
  disagree. A value is reported only if its field applies, is filled and is
  valid; hidden or stale branches are never exported or counted.
- `facts.ts` (`buildTable2Report`) turns the evaluation into typed facts,
  document metadata (entity identifier, notification date, language) and the
  issues the export dialog lists (`lib/export/export-issues.ts`). Every issue
  carries the ITS code, the form section and, where possible, the DOM id of
  the input to focus.
- `statements.ts` holds the fixed statements (00, 02–07, E.15) in the wording
  of the Official Journal.
- `draft-migration.ts` migrates drafts saved by earlier versions (1.0.0 and
  2.0.0) and returns readable warnings; `lib/draft-io.ts` (`parseDraftJson`)
  validates every imported field by type.
- `lib/export/othr-renderer.ts` decides **how** the report is serialised:
  contexts, units, ids, `escape` attributes, hidden enumeration facts, and the
  human-readable layout. It never invents a value.
- `lib/export/reporting-period.ts` holds the context-period convention shared
  with the ART/EMT exporter: duration = 1 January of the notification year up
  to the notification date, instant = the notification date (ESMA's
  instant/duration rules require the instant to equal the duration end).

## Decisions

- **Filing role (02) decides Part A or Part C.** Part C is reported only when
  the person filing is the operator of the trading platform; otherwise Part A.
  Data left in the unused part produces a warning and is never exported.
- **A.15** follows the ITS meaning: "Has the offeror been established for the
  past three years?" `true` shows and requires A.16, `false` shows and
  requires A.17 (as ESMA's `A15ConditionalRuleA16`).
- **E.1** has only the two taxonomy members (offer to the public, admission to
  trading). A white paper that does both is reported as an offer to the
  public with G.9 "sought" and E.33–E.36 filled; offer-only fields (E.3–E.11,
  E.15–E.32) do not apply to admission-only filings.
- **09, F.13, F.14 and G.13** are unconditional ERRORs in ESMA's linkbase
  although the ITS says "where available" or makes them conditional. When they
  are empty and the ITS condition does not apply, the user gets a warning that
  explains ESMA's rule. The app never fills them in (no ticker used as a DTI).
- **Invalid values** are not exported and are listed as errors.
- **ITS requirements beyond ESMA's linkbase** (APP_RULES `ITS-*`): E.37–E.40
  are required for an offer to the public as well (ESMA checks them only for
  an admission to trading), E.13/E.14 are recommended for an admission to
  trading, and B.11 stays recommended when the issuer has an LEI.
- **Cross-checks** (warnings): 02 filing role versus E.1, the home Member
  State (F.18) listed as a host (F.19), and F.12 naming a language other than
  English (the export declares `xml:lang="en"`).
- **Entity identifier scheme.** An LEI uses `http://standards.iso.org/iso/17442`.
  A national identifier uses the expanded name of the concept that holds it
  (`buildNationalIdentifierScheme` in `lib/export/ixbrl.ts`, one rule for
  Tables 2, 3 and 4): A.7 for the offeror or person seeking admission, C.7 for
  the operator. The party comes from the filing role (`meta.entityIdentifier.party`),
  never from which facts happen to be filled.
- **Units.** S.14 is entered in kgCO2e and S.27 in grams per transaction
  (Delegated Regulation (EU) 2025/422); the facts keep `utr:tCO2e` / `utr:t`
  with `scale="-3"` / `scale="-6"`. Drafts before 3.0.0 asked for tonnes and
  are converted on import.
- **Visible text.** Boolean facts show the ITS value texts (G.9 "Sought" /
  "Not sought", A.15 "Yes – established for the past three years", 05 "Not
  applicable", ...), and field titles use the ITS field names where ESMA's
  labels have typos or the legacy "other token" wording. The fact values and
  tagging are unaffected.

## Checking an export with Arelle

See `scripts/validate-with-arelle.md`.
