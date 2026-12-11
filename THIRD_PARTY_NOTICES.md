# Third-party notices

This repository is licensed under the Apache License 2.0 (see
[LICENSE](LICENSE)). It also contains source code written by third parties.
That code is **not** covered by the Apache License 2.0; it remains under the
licence reproduced below.

Dependencies installed from npm (see `package.json`) are not vendored here and
are distributed under their own licences, which you can find in each package.

## shadcn/ui

- Files: the shadcn/ui components in `components/ui/` (alert, badge, button,
  checkbox, dialog, dropdown-menu, input, label, progress, select, separator,
  sheet, textarea, tooltip) and the `cn` helper in `lib/utils.ts`.
  `components/ui/tag.tsx` and `components/ui/status-dot.tsx` are not from
  shadcn/ui; they are this project's own design-system primitives.
- Source: https://github.com/shadcn-ui/ui (components added with the shadcn
  CLI, "new-york" style; see `components.json`)
- Changes: adapted to this application (styling, accessibility and
  behaviour changes in several components).

```text
MIT License

Copyright (c) 2023 shadcn

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Chivo font

- File: `assets/fonts/Chivo-Light.ttf` (static Light instance, used only to
  render the share image in `app/opengraph-image.tsx`)
- Source: https://github.com/Omnibus-Type/Chivo (via Google Fonts)
- Copyright 2019 The Chivo Project Authors
- Licence: SIL Open Font License 1.1, full text in `assets/fonts/OFL.txt`

The Chivo and Chivo Mono web fonts used by the site are downloaded and
self-hosted by `next/font` at build time; they are not stored in this
repository.

## ESMA MiCA taxonomy

`lib/othr/table2-schema.ts` is generated from the MiCA XBRL taxonomy
(version 2025-03-31) published by the European Securities and Markets
Authority (https://www.esma.europa.eu/document/mica-taxonomy-2025). It
contains concept names, labels, enumeration members and validation messages
taken from that taxonomy. Check ESMA's terms of use for the taxonomy before
redistributing it.

## Partner logos

The logos in `public/partners/` (LAWSIDE, CERHA HEMPEL, LEXR, Storm Partners,
Lexify and MiCA Crypto Alliance) are trademarks of their respective owners. They are shown on the
landing page to link to those firms and are not covered by this repository's
licence. Remove or replace them if you run your own instance.

## Cardano brand assets

The Cardano logos and favicons in `public/brand/`, `public/favicon.ico`, the
icons in `public/favicons/` and the Cardano mark drawn by `app/apple-icon.tsx`
are trademarks of the Cardano Foundation. They are not covered by this
repository's licence. Remove or replace them if you run your own instance.

The landing hero images in `public/hero/` (`home-shape-light.webp`,
`home-shape-dark.webp`, `home-accent-circle.webp`, `noise.webp`) are copied
unchanged from the cardano.org website repository
(https://github.com/cardano-foundation/cardano-org,
`static/img/web2026/hero/`). They are Cardano Foundation brand artwork; the
same applies to them.

## cardano.org design tokens

- File: `app/styles/tokens.css`
- Source: a port of the design-token block in `src/css/custom.css` of the
  cardano.org website repository
  (https://github.com/cardano-foundation/cardano-org), taken through the
  cips.cardano.org frontend, which adds a block of its own
- Licence: Apache License 2.0, the same licence as this repository
