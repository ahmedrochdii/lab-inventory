# Arabic interface brief

Goal: the app can be switched between English (exactly as it is today) and Arabic, per device, with nothing else changing.

## What gets translated

Only interface chrome: navigation, tile labels and subtitles, page titles, buttons, field labels and placeholders, table headers, filters and chips, empty states, toasts, warnings, confirm dialogs, the offline card and the update banner.

Never translated, never reordered, never reformatted: material names, brand names, supplier names, person names, lot numbers, RD codes, certificate numbers, remarks, units, dates, quantities. These are data, and they stay exactly as they are typed.

Printed labels stay English and keep their current layout, whatever the interface language is. Printing is physical and locked; the Arabic mode must not touch it.

## How

1. Extract every interface string into one dictionary, `app/lang/en.json`, keyed by a short stable key (`home.check`, `add.lot`, `brands.take`). English values move out of the markup into that file. Nothing visible should stay hardcoded.
2. `app/lang/ar.json` holds the same keys with Arabic values. I will supply and review these; do not invent Arabic copy.
3. One `t(key)` helper, used everywhere, with English as the fallback for any missing key.
4. A language switch next to the theme switch, stored per device in localStorage, default English. Switching applies immediately, no reload.
5. Arabic mode sets `lang="ar"` and `dir="rtl"` on the document element. The layout mirrors on its own; fix what does not.
6. Numbers, lot codes, RD codes, dates and units inside Arabic text get `dir="ltr"` isolation so they never flip or scramble.
7. Arabic needs its own font stack and slightly looser line-height; check that nothing clips in tiles, chips, table cells or buttons.

## Must not break

- The tile container transition, in and out, including in RTL.
- The theme switch and its colour cross-fade.
- The update banner and its once-per-build rule.
- The sheets, the search expand, the hold-to-confirm and the rest of the micro-interactions.
- Every data path: takes, brands, certificates, labels. The Arabic mode changes text only.

## Order of work

Step one is the extraction and the `t()` helper with English only, and a check that the app looks and behaves identically. Push that on its own branch first. Arabic values come after I have reviewed the extracted English list.
