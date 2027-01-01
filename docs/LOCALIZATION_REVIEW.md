# Localization Review Checklist — Bengali (`bn`) & Hindi (`hi`)

> [!IMPORTANT]
> **Review Status (2026-12-31):** Both Bengali (`bn`) and Hindi (`hi`) language packs are currently marked **`draft-unreviewed`**. No native-speaker sign-off has been completed yet. Do **not** claim native-quality copy or pronunciation until a qualified native speaker reviews every section below.

*(Note: Review status metadata lives strictly in code/docs, never inside the child-facing interface.)*

## Coverage Summary

| Domain | English (`en`) | Bengali (`bn`) | Hindi (`hi`) |
| --- | --- | --- | --- |
| UI translation keys | 100% (reference) | 100% (draft) | 100% (draft) |
| Alphabet letters | 26 (uppercase/lowercase) | 50 (11 স্বরবর্ণ + 39 ব্যঞ্জনবর্ণ) | 46 (13 स्वर + 33 व्यंजन) |
| Future conjunct support | N/A | `group: 'conjunct'` ready | `group: 'conjunct'` ready |
| Numbers (`0–20`) | 21 (`0–9`) | 21 (`০–৯`) | 21 (`०–९`) |
| Colors | 10 | 10 | 10 |
| Shapes | 8 | 8 | 8 |
| Animals / Fruits / Vegetables / Vehicles / Objects | 44 (shared IDs) | 44 (shared IDs) | 44 (shared IDs) |
| Picture Stories | 3 books / 12 pages | 3 books / 12 pages | 3 books / 12 pages |
| Native-speaker review | Baseline complete | **Pending review** | **Pending review** |

## Native-Speaker Checklist

For both **Bengali (`bn`)** (`src/languages/packs/bn/`) and **Hindi (`hi`)** (`src/languages/packs/hi/`):

- [ ] **Spelling & Unicode normalization**: Verify every glyph, matra, anusvara, chandrabindu, and nukta renders cleanly (all alphabet strings are NFC-normalized).
- [ ] **Natural child-friendly phrasing**: Check stories, descriptions, and encouragement messages sound warm and natural for ages 2–5 (not stiff or literal).
- [ ] **Alphabet example words**: Confirm every letter pairs with an age-appropriate, familiar word (especially `ড়`, `ঢ়`, `ং`, `ঃ`, `ঙ`, `ञ`, `ण`, `ष`, `अः`, and `ठ`). Replace shared placeholder illustrations with word-specific art where needed.
- [ ] **Pronunciation & phonics**: Record or verify natural pronunciations for letters, phonics, numbers, operators, vocabulary, and all 12 story pages per language.
- [ ] **Vocabulary appropriateness**: Confirm everyday words match regional toddler speech (e.g., Bengali *প্যাঁচা* / *টিয়া পাখি* / *জল*; Hindi *बत्तख* / *गेंद* / *किताब*).
- [ ] **Cultural appropriateness**: Verify story themes, foods, animals, and objects are welcoming and familiar.
- [ ] **Toddler readability**: Check bundled fonts (`Noto Sans Bengali`, `Noto Sans Devanagari`, OFL-1.1) on real Android and iOS devices for line-height, matra spacing, and representative conjuncts (`ক্ষ`, `জ্ঞ`, `ত্ত`, `क्ष`, `ज्ञ`, `त्र`, `श्री`).
