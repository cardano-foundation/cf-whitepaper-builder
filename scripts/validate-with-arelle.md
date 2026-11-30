# Validating exports with Arelle

The unit tests check that every export is well-formed XHTML, uses only
concepts of its taxonomy table, tags each reported value exactly once and
contains no executable content. They cannot run ESMA's XBRL validation,
because Arelle and the taxonomy package are not part of CI. Before a release,
and after any change to the exporters, the mapping or the rules, validate the
regression fixtures locally with Arelle.

## What you need

- Python 3.9 or later with Arelle: `pip install arelle-release`
  (or set `ARELLE` to another Arelle command line, e.g.
  `ARELLE="/path/to/venv/bin/python -m arelle.CntlrCmdLine"`).
- ESMA's MiCA taxonomy package 2025-03-31 (the `.zip` published by ESMA). It
  contains the formula linkbases with ESMA's validation rules.

## Steps

1. Write the fixture documents to a directory:

   ```sh
   OTHR_PIPELINE_OUT=/tmp/mica-out pnpm exec vitest run lib/export/__fixtures__/othr-pipeline.test.ts
   REGULATORY_SAMPLES_OUT=/tmp/mica-out pnpm exec vitest run lib/export/__fixtures__/regulatory-pipeline.test.ts
   ```

   The OTHR run also writes `<name>.issues.json`: the issues the export
   dialog shows for that draft.

2. Validate them:

   ```sh
   scripts/validate-with-arelle.sh /path/to/mica_taxonomy_2025.zip /tmp/mica-out/*.xhtml
   ```

   The script prints the number of ERROR and WARNING messages per file, lists
   the errors and writes a full log next to each file. It exits with status 1
   if any file has an ERROR-level message.

## Expected result

| Fixture                                                                                             | Arelle                                                                                                                                |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| OTHR `offeror`, `operator`, `issuer-differs`, `admission-only`, `migrated-completed`, `adversarial` | 0 errors, 0 warnings                                                                                                                  |
| OTHR `offeror-unanswered`                                                                           | 1 error: `I09PresenceRule` (09 left empty for a token that is not a utility token)                                                    |
| OTHR `operator-unanswered`                                                                          | 2 errors: `F13PresenceRule`, `F14PresenceRule` (no DTI)                                                                               |
| OTHR `migrated-as-imported`                                                                         | errors for the answers the migration could not carry over (02 role, D.5 person type) plus the four rules above; all listed by the app |
| OTHR `blank-with-lei`                                                                               | many presence errors; every one is also listed by the app                                                                             |
| ART `full`, `hostile`                                                                               | 0 errors, 1 warning: `A7ConditionalRuleA9` (the synthetic sample fills A.9 parent company together with the A.7 LEI)                  |
| EMT `full`, `hostile`                                                                               | 0 errors, 0 warnings                                                                                                                  |

Why the "unanswered" fixtures fail: ESMA's linkbase makes 09, F.13, F.14 and
G.13 unconditional ERRORs although the ITS says "where applicable" or "where
available". The app never invents these values; it shows a warning that
explains ESMA's rule (see `lib/othr/rules.ts`). The "filed" fixtures answer
those warnings, as a filer who wants the file to pass ESMA's validation would.

Every rule Arelle reports for an OTHR fixture should also appear in its
`.issues.json` (by `ruleId`, or as the field the rule depends on: for example
`A1C1PresenceRule` shows as "A.1 Name" and `I05PresenceRule` as "D.6"). If
Arelle reports a rule the app does not, fix the mapping or the rules in
`lib/othr/`.

Note: Arelle's default log format has no level. The script sets
`--logFormat` so that ESMA formula failures are counted by their severity.
