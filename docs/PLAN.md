# shirhashirim.org.il: mobile-first redesign, HE/EN/FR switch, fix links

## Context
The main pages are unstyled HTML 4 with mixed languages and no mobile layout. `files/shv-scores-by-tanakh.html` already has a good modern look. Goal: one shared design based on that page, a Hebrew/English/French switch, and working links. The site stays plain static HTML with no build step, and all existing URLs keep working.

Broken links found:
- `songs.html`: 2 torrent links (Vol 1, Library 6.0) point to files not on disk.
- `files/shv-scores-by-tanakh.html`: 9 links to `pdf/Scores/Editions Choudens/MBR - 0{1,2,3} Volume N Score.pdf`, which do not exist. The same volumes appear to be at `files/Volume N Score.pdf`.
- Same page: 23 links to `Message Biblique Integral.pdf`, which is untracked and 114 MB (GitHub's limit is 100 MB).

## Open items (site owner)
- Done: `Message Biblique Integral.pdf` is no longer linked as one file; its 23 links now open the per-passage PDFs.
- Review the new French text, and any new Hebrew text, before it is pushed.

## Approach

### 0. Document the plan in the repo (first step)
- Create the `redesign` branch, then add `docs/PLAN.md`: goals, design decisions, mobile layout (1a), page table, link fixes, open items, and a task checklist.
- Tick off tasks and record any changed decisions as each step finishes, so the work can be picked up in a later session.
- Add a one-line pointer to it in `README.md`.
- The file may be publicly reachable once pushed, so it contains no personal details or local paths.

### 1. Shared assets (new)
- `css/site.css`: colour variables, cards, section headers and link pills lifted from the inline `<style>` in the Tanakh scores page. Uses logical properties (`margin-inline`, `text-align: start`) so it works in both directions. Mobile-first, see 1a.
- `script/site.js`: the language switch.
  - Text sits in the HTML as sibling elements marked `lang="he|en|fr"`; CSS shows the one matching `<html data-lang>`.
  - The script sets `lang`, `dir` and `data-lang`. Order of choice: `?lang=`, then `localStorage`, then browser language, then English.
  - With JavaScript off, all three languages show, so nothing is hidden.
- Each page gets the same short header (site name, nav, language switch) and footer, written directly in the HTML.

### 1a. Mobile layout (designed first; desktop builds on it)
Base CSS is the phone layout; `min-width: 640px` and `960px` add columns. Every edited page gets a viewport meta tag.

**Phone frame, all pages**
```
+------------------------------+
| Shir Hashirim     HE EN FR   |  sticky top bar, 3 language buttons
+------------------------------+
| page title                   |
| content, one column          |
+------------------------------+
| Home  Listen  Scores  Study  |  fixed bottom bar, icon + label
+------------------------------+
```
- From 640px up, the bottom bar becomes ordinary links in the header.
- Order mirrors in Hebrew. The bottom bar respects the iPhone safe area, and content is padded so it is never covered.
- Tap targets at least 44px high, body text 16px or larger, no sideways scroll at 320px.

**Per page on a phone**
- **Home**: mosaic image, short hero text, then full-width stacked cards (2 columns at 640px, 3 at 960px).
- **Songs / Tanakh-order list**: one full-width row per recording with book and verses. Drive, local and torrent sections collapse with `<details>`; local MP3s open by default.
- **Player**: large song title, full-width song picker, big play/pause button, smaller replay, random and stop buttons below. Phones block autoplay, so if `audio.play()` is refused it shows "Play" instead of appearing to be playing.
- **Score volumes / books**: cover on top, title and file size, then full-width Drive and local buttons. File size matters on mobile data.
- **Tanakh scores**: sticky Torah / Nevi'im / Ketuvim jump links. Each book is a collapsible `<details>` with its count, closed at first to avoid a very long scroll. Score links wrap as large pills under the reference.
- **Introductions** (`intro_e/`, `intro_h/`): text unchanged; check the sheet music fits, and let it scroll inside its own box if it does not.

Images get set dimensions and `loading="lazy"` below the first screen.

### 2. Pages to restyle
| Page | Change |
|---|---|
| `index.html` | Hero text with the mosaic image, then cards for each section. Keep the Plausible, Tag Manager and Facebook code. |
| `songs.html` | Drive albums, local MP3 list and torrents as three sections. |
| `files/index.html` | Four score volumes as cards with covers; prominent link to the Tanakh scores page. |
| `files/books.html` | Study text and the two book editions as cards; fix the malformed `alt` attributes. |
| `music/index.html` | Same random player, restyled. Also fix `updatePlayButton()`, which adds another click listener on every call, and show the song name instead of the full URL. |
| `music/hebrew.html` | Same Tanakh-order list and verse links, restyled, with book names in three languages. |
| `intro/index.html` | Restyled chooser for the English and Hebrew introductions. |
| `files/shv-scores-by-tanakh.html` | Move its styles to `site.css`, add header and switch, fix links. |

French text covers navigation, headings and short descriptions. The long introductions are three separate pages, `intro_e/`, `intro_h/` and `intro_f/` (see the decision log).

### 3. Links
- `songs.html`: Vol 1 → `La musique de la Bible revelee (1976).torrent`; Library 6.0 → `The_Biblical_Chant_Library_6.iso.torrent`.
- Tanakh scores page: the 9 Choudens links → `files/Volume N Score.pdf`, after opening the PDFs to confirm that the page numbers cited match. Change absolute site links to relative ones so they can be tested locally.
- The 23 Integral links → the Drive URL, keeping the "p.N" labels, since Drive links cannot jump to a page.
- Add the Integral PDF to `.gitignore` (new file) so it is not committed by accident. The local copy is not touched.

### Not touched
`institutionroidavid/` (archived site), `details/`, `mping/`, `intro/emeth.*`, the Google verification file, and all audio and PDF files.

### Git
All work happens on the `redesign` branch from step 0. Your uncommitted torrent changes carry over; the new `songs.html` links need them, so they must go live together. No commit or push until you ask.

## Verification
1. Link check script over all edited pages: every local link resolves to a file, with exact case, that is tracked or due to be committed. Expect 0 broken, apart from the Integral links if the Drive URL is still pending.
2. Request each external link once and list failures.
3. Serve with `python -m http.server` and open each page in the browser at 320, 375, 768 and 1280px widths, in all three languages. Check direction, no sideways scroll, tap target sizes, nothing hidden behind the bottom bar, no console errors, and that the language choice persists between pages.
4. Player: play, pause, resume, replay, stop and pick a song; confirm one click toggles once.
5. Confirm the analytics snippets are still in `index.html`, and that every old link target is still present on its page.

Checks 1–3 are independent per page, so they run in parallel.

## Task checklist
- [x] Branch and plan document
- [x] Shared CSS and language switch
- [x] Home
- [x] Songs
- [x] Score volumes
- [x] Study / books
- [x] Player
- [x] Tanakh-order recordings
- [x] Introduction chooser, back links on introductions
- [x] Tanakh scores page
- [x] Link fixes (torrents, Choudens volumes)
- [x] Drive URL for the Integral PDF
- [x] Verification 1-5
- [x] French introduction, restyled Hebrew and English introductions
- [x] Second level in Writings
- [x] Hebrew introduction corrected
- [ ] French and Hebrew text reviewed by owner

## Decision log
- Volume links open at the cited page: printed page N is PDF page N + 14 in volumes 1, 2 and 3 (checked against the scans).
- The two "individual psalms" folder links returned 404 on the live site. They are replaced by a numbered list of all 150 psalms.
- Book counts on the Tanakh scores page now match the entries listed (Genesis 8, Exodus 8; they said 9 and 11).
- Books on the Tanakh scores page start closed on phones and open on wider screens.
- The home page text was lightly corrected in English and Hebrew, and translated to French.
- The Wikipedia extract on the study page stays in English, inside a collapsible box.
- Sheet music on the introductions scrolls inside its own box.
- Writings has a second level on the recordings page and the Tanakh scores page: Psalms, Song of Songs, Other Writings. Psalms and Song of Songs come first, so Proverbs now follows Song of Songs.
- `intro_f/` is a transcription of the author's own French text from volume 1 (printed pages III, VI, VII and 40 to 44), not a translation. Accents missing from the typewritten capitals were added.
- The French text is the source for all three introductions. Where another language contradicts it, follow the French.
- The English introduction keeps its printed wording except for these corrections: sign note (E) says psalmody, not prosody; "transposition" replaces "intervention" (interversion); the commentators are those "of that time"; and the typos "Accompanient", "epurt" and "as they bound".
- The Hebrew introduction was rewritten from the French original, because the old text read like machine translation. Biblical quotations were copied over unchanged. Terms: note תו, bar תיבה, slur קשת, accidental סימן היתק, psalmody שירת המזמורים, prosody קריאת הפרוזה.
- The Hebrew introduction leaves out the pronunciation section, which explains how to read the Hebrew in Latin letters.
- `institutionroidavid/index.html` forwarded to a doubled folder name (404); it now uses the full path.
- Every page has a way home: the shared menu, or a "Home" bar on the archived site and the Library 7.0 file list. `mping/` and the Google verification file are for services, not visitors, so they have none.
- The Facebook page is linked in the footer of every redesigned page and on the archived contact page. It replaces the Like widget on the old home page.
- DigitalOcean serves folder addresses without redirecting to the final slash (`/files`), which breaks relative links. A short script at the top of each folder's `index.html` adds the slash.
- Preview: the `redesign` branch is served at `/redesign/` by a second static site component in the DigitalOcean app. Delete that component after merging.
- `intro/` no longer asks for a language: it forwards to the introduction in the current one. Its three links remain only for browsers without JavaScript.
- Introductions are separate pages, so the language buttons there go to the matching page. They are linked by `hreflang` in each page head.
- Verified: 108 layout checks (11 pages, widths 320/375/768/1280, each language), player controls, language memory, all links.

## Adding or changing text
Each translated text is three sibling elements with class `t` and `lang="en"`, `"he"` or `"fr"`. Edit all three. The three page titles are the `data-en`, `data-he` and `data-fr` attributes on `<title>`.

## Verification ruler
`intro/emeth.html` was redrawn from the printed ruler (Volume 1, p. 43) in the site design. Notes are inline SVG, so no music font is needed. Lower signs: four scales, each one step below the previous. Upper signs: steps from the note of the preceding lower sign, measured on the scan. The directions for use repeat the text of the introductions; if that text changes, change it here too.

## Hebrew font
Cantillated Hebrew (sign charts, verification ruler, and the verses quoted in the Hebrew introduction, marked `class="quote"`) uses Magalith Tanach Pro (Samtype) instead of SBL Hebrew. The stylesheet is `css/MagalithTanachPro-webfont.css`, and the file is loaded from `https://tanach.geulah.org.il/src/fonts/`. It is a commercial font (the site owner has confirmed holding a licence), so never commit it to this public repository. That server must send `Access-Control-Allow-Origin: https://shirhashirim.org.il` for its fonts; without it, visitors who do not have the font installed see their browser's serif font. The Mahpakh sign is U+05A4, not the look-alike Yetiv (U+059A); the Yetiv in the 1 Chronicles 25:6 quotation is correct.

## Google Drive account
The Google Drive files linked from this site belong to the account `geulah.org.il@gmail.com`. Use it to upload, replace or re-share them. Files must stay shared as "anyone with the link".

Only the Library 6.0 folder is still linked, from `songs.html` and `institutionroidavid/ecrivez.html`. On 2026-12-29 the four album folders returned 404, so the site plays the albums from `music/` instead. To do: find another home for the 3 GB Library 6.0 image.

## Recordings
`songs.html` groups the 52 numbered MP3s in `music/` by album, using their album tags. The unnumbered names (`Psalm1.mp3`) are symbolic links kept for old addresses. They do not play from a Windows checkout, so pages should link to the numbered files.

## Integral PDF
The site has this book as one PDF per passage, in `pdf/Scores/Fondation Roi David/MBR - 04 Message Biblique Integral/`; the Tanakh scores page links each with its printed page. The study (`02_analysis.pdf`) is linked from `files/index.html`. The whole book (over GitHub's 100 MB limit) and the working folder `pdf/Message Biblique Integral/` stay local and are ignored by git. Two file names are misleading: `03-14_1sa007_001.pdf` is 2 Samuel 7 (p. 156) and `03-22_1ch009_001.pdf` is 2 Chronicles 9 (p. 220); the page lists them correctly.