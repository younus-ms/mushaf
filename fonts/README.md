# Fonts

Four fonts are embedded in `dist/mushaf.html` and the APK; one more file is kept for reference only.

| File | Family (CSS) | Name / version | Used | Missing glyphs of the 81 in the ayah text |
| --- | --- | --- | --- | --- |
| `UthmanicHafsV20.ttf` | `HafsV20` | KFGQPC Uthmanic Script HAFS 2.0 | yes, default | 0 |
| `UthmanTN1.ttf` | `TN1` | KFGQPC Uthman Taha Naskh 2.0 | yes, selectable | 23 |
| `UthmanTN1B.ttf` | `TN1B` | KFGQPC Uthman Taha Naskh Bold 2.0 | yes, selectable | 23 |
| `AmiriQuran-Regular.ttf` | `AmiriQuran` | Amiri Quran 1.001 | yes, selectable and fallback | 1 (U+065E) |
| `HafsSmart.ttf` | — | KFGQPC Hafs Smart 0.08 (2010) | no, reference only | 71 |

"Missing" is counted against the 81 distinct characters of the `aya_text` column of
`data/hafsData_v2-0.xlsx`; whitespace is not counted. The sura names in `sura_name_ar` use 41
distinct characters, and the only one missing from `UthmanicHafsV20.ttf` is U+0622 (آ), which
occurs only in the name of sura 3, آل عمران; that name is drawn in the interface font, not in the
Quran font, so it is unaffected.

## Licences

- **KFGQPC fonts** (`UthmanicHafsV20.ttf`, `UthmanTN1.ttf`, `UthmanTN1B.ttf`): copyright King Fahd
  Glorious Quran Printing Complex. Redistributed under the Complex's electronic end-user licence,
  reproduced in `KFGQPC-EULA.txt`. The grant covers use, copying and distribution; it forbids
  modifying the font and selling the font itself. All three files are byte-for-byte the originals
  supplied by the Complex; nothing was edited, subsetted or renamed inside the font.
- **Amiri Quran** (`AmiriQuran-Regular.ttf`): SIL Open Font License 1.1, in `OFL.txt`.

## Why HafsSmart.ttf is not used

`HafsSmart.ttf` is the KFGQPC "Hafs Smart" font, version 0.08, from the older smart-font line.
Its character map contains:

- the ten Arabic-Indic digits U+0660–U+0669 (the only characters of the ayah text it covers),
- space, ZWNJ, ZWJ and a few control glyphs (`zeronojoin`, `zerojoin`, `lefttoright`, `righttoleft`),
- 2,740 glyphs addressed in the private-use area U+E000–U+EAFF.

It contains no Unicode Arabic letters at all (U+0621–U+064A are absent), and no GSUB/GPOS tables.
It is meant to be used together with text encoded in its own private-use scheme, where each code
selects a pre-shaped word form. The Quran text in this project is Unicode Uthmani text, so this font
cannot draw it: browsers fall back to another font for every letter, and the result is identical to
having no font at all. The file is kept here for reference in case the matching encoded text is
supplied later.
