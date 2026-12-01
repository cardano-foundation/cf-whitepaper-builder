# Third-party notices

This repository is licensed under the Apache License 2.0 (see
[LICENSE](LICENSE)). It also contains source code written by third parties.
That code is **not** covered by the Apache License 2.0; it remains under the
licence reproduced below.

Dependencies installed from npm (see `package.json`) are not vendored here and
are distributed under their own licences, which you can find in each package.

## React Bits: LightRays

- File: `components/LightRays.tsx` (with `components/LightRays.css`)
- Source: https://github.com/DavidHDev/react-bits,
  `src/content/Backgrounds/LightRays/LightRays.jsx` and `LightRays.css`, as of
  upstream commit `c83b5e7e026f003af33ff9ebc3d93afb5c86ad22`
- Author: David Haz
- Changes: ported to TypeScript; the render loop pauses while the canvas is off
  screen or the tab is hidden, and on request (`paused`); reduced-motion users
  get a still frame; the
  device pixel ratio is capped at 1.5; WebGL failures and context loss are
  reported to the caller so it can show a static background.

The licence below is the upstream `LICENSE.md` at that commit. Later upstream
versions of the licence add restrictions that concern the React Bits tools and
sound library; they do not change the terms for the component used here.

```text
MIT + Commons Clause License Condition v1.0

Copyright (c) 2025 David Haz

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, and distribute the Software **as part of an application, website, or product**, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

## Commons Clause Restriction

You may use this Software, including for any commercial purpose, **so long as you do not sell, sublicense, or redistribute the components themselves-whether alone, in a bundle, or as a ported version.**

## No Warranty

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

Note: the Commons Clause restriction means this file is not open source in the
OSI sense. It may be used as part of this application, but it must not be
sold, sublicensed or redistributed on its own. If that is a problem for a
fork, replace the component with the static gradient the landing page already
uses in light mode.

## shadcn/ui

- Files: `components/ui/*.tsx` (alert, badge, button, checkbox, dialog,
  dropdown-menu, input, label, progress, select, separator, sheet, textarea,
  tooltip) and the `cn` helper in `lib/utils.ts`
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
