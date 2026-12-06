# Sources

| What | Source | Version | Licence / terms | Where |
| --- | --- | --- | --- | --- |
| Qur'an Arabic | [Tanzil Project](https://tanzil.net), Uthmani text | 1.1 | CC BY 3.0. Verbatim copies only; attribute Tanzil and link to tanzil.net; keep the copyright notice | `vendor/tanzil/` (notice kept in the file) |
| English meanings | [QuranEnc.com](https://quranenc.com/en/browse/english_rwwad), Rowwad Translation Center (`english_rwwad`) | see `vendor/quranenc/english_rwwad/VERSION.json` | QuranEnc republication terms: do not alter the text, credit QuranEnc and the version, adopt upstream updates | `vendor/quranenc/` |
| Hadith Arabic | Printed editions via [al-Maktabah al-Shamilah](https://shamela.ws); the page is linked on every item | n/a | Classical texts, public domain | `content/` |
| Hadith and dua English | Project contributors | n/a | CC BY-SA 4.0 | `content/` |
| Recitation audio | [everyayah.com](https://everyayah.com) per-ayah MP3s (Alafasy, Husary, 64 kbps) | n/a | No published licence. The app does **not** bundle or rehost audio; it downloads from everyayah.com only when the user asks. Maintainers should obtain written permission before any mirroring. | downloaded at runtime |
| Arabic font | [Amiri Quran](https://github.com/aliftype/amiri) by Khaled Hosny, via `@fontsource/amiri-quran` | npm | SIL Open Font License 1.1 | bundled |

## Updating a source

```sh
npm run fetch-sources   # re-downloads Tanzil, the QuranEnc surahs used, and audio sizes
git diff vendor/        # review every change
npm run build && npm test
```

When the Tanzil text or translation changes, any affected `scholar-reviewed` item should be
re-checked.
