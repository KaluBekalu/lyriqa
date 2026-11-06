# App Store listing · Lyriqa

Copy for App Store Connect. Character limits are Apple's; counts are shown so edits stay in bounds.

## Identity

| Field | Value |
|---|---|
| Bundle ID | com.tibeblabs.lyriqa |
| SKU | lyriqa-ios |
| Primary language | English (U.S.) · add Amharic localization for description |
| Primary category | Music |
| Secondary category | Reference |
| Age rating | 4+ (no objectionable content, no accounts, no ads) |
| Price | Free |
| Support URL | https://lyriqa.tibeblabs.com/about |
| Marketing URL | https://lyriqa.tibeblabs.com |
| Privacy policy URL | https://lyriqa.tibeblabs.com/privacy |
| Copyright | 2026 Tibeb Labs |

## Name (30 max)

`Lyriqa · ሊሪቃ` (13)

## Subtitle (30 max)

`Mezmur lyrics, offline` (22)

## Promotional text (170 max, editable without a new build)

`Find, read, and sing along to Amharic, Tigrinya, and Afaan Oromoo mezmur. Save favorites and read offline.` (105)

## Keywords (100 max, comma separated, no spaces after commas)

`mezmur,mezmur lyrics,ethiopian,orthodox,amharic,tigrinya,oromo,hymn,gospel,ግጥም,መዝሙር` (83)

## Description (4000 max) · English

Lyriqa is a community library of mezmur lyrics. Search a song by title, artist, or a line you remember, and read the words in a typeface made for Ethiopic script.

READ THE WAY YOU LIKE
• Three Ethiopic typefaces: Menbere, Sadiss, and Brana
• Adjust text size with one tap
• Light and dark reading modes, or follow your phone's setting
• Keep the screen awake while you sing

FIND SONGS FAST
• Search in Amharic, Tigrinya, Afaan Oromoo, or English
• Browse by singer, choir, album, category, or language
• Recently viewed songs are one tap away

TAKE IT WITH YOU
• Save favorites for quick access
• Songs you've opened stay readable offline
• Share a song with a link, or watch it on YouTube

BUILT BY THE COMMUNITY
Lyrics come from the community and from public archives. Found a mistake or a missing song? Suggest a correction from the song page and it goes straight to the editors.

No account. No ads. Just the words.

## Description · Amharic (for the Amharic localization)

ሊሪቃ የማኅበረሰብ የመዝሙር ግጥሞች ቤተ መዝገብ ነው። መዝሙርን በርዕስ፣ በዘማሪ ስም ወይም በሚያስታውሱት አንድ ስንኝ ፈልገው ለግዕዝ ፊደል በተሠራ የፊደል ቅርጽ ያንብቡ።

እንደፈለጉት ያንብቡ
• ሦስት የፊደል ቅርጾች፦ መንበረ፣ ሳድስ እና ብራና
• የፊደል መጠንን በአንድ ንክኪ ያስተካክሉ
• የብርሃን እና የጨለማ ገጽታ፣ ወይም የስልክዎን ቅንብር ይከተሉ
• ሲዘምሩ ማያ ገጹ እንዳይጠፋ

መዝሙሮችን በፍጥነት ያግኙ
• በአማርኛ፣ በትግርኛ፣ በአፋን ኦሮሞ ወይም በእንግሊዝኛ ይፈልጉ
• በዘማሪ፣ በመዘምራን፣ በአልበም፣ በምድብ ወይም በቋንቋ ያስሱ
• በቅርብ ያዩዋቸው መዝሙሮች በአንድ ንክኪ

ከእርስዎ ጋር ይዘውት ይሂዱ
• የተመረጡ መዝሙሮችን ያስቀምጡ
• የከፈቷቸው መዝሙሮች ያለ ኢንተርኔት ይነበባሉ
• መዝሙርን በአገናኝ ያጋሩ ወይም በYouTube ይመልከቱ

በማኅበረሰብ የተገነባ
ግጥሞቹ ከማኅበረሰቡ እና ከሕዝብ ማህደሮች የመጡ ናቸው። ስህተት ወይም የጎደለ መዝሙር አገኙ? ከመዝሙሩ ገጽ እርማት ያቅርቡ፤ በቀጥታ ወደ አርታኢዎቹ ይደርሳል።

መለያ የለም። ማስታወቂያ የለም። ክትትል የለም። ግጥሙ ብቻ።

## What's New (first release)

`First release: search, browse, favorites, offline reading, light and dark modes, three Ethiopic typefaces.`

## App Privacy questionnaire (App Store Connect → App Privacy)

Answer **"Yes, we collect data from this app"**, then declare exactly two types, both **not linked to the user's identity** and **not used for tracking**:

| Data type | Category | Purpose |
|---|---|---|
| Product Interaction | Usage Data | Analytics |
| Device ID | Identifiers | Analytics |

Rationale: the app sends screen views and a handful of product events (song opened, search run, favorite toggled, share tapped) to PostHog, hosted in the EU. PostHog's SDK keeps a random anonymous id on the device so repeat opens count as one user; the app never calls identify(), so the id is linked to nothing. Search queries are sent as typed, so answer "Search History" only if Apple's reviewer asks; it is arguably covered by Product Interaction. No ads SDK, no App Tracking Transparency prompt needed (first-party analytics, no data brokers, no cross-app linking). Favorites, recents, settings and the lyrics cache still live only on the device. The API sees an IP address transiently for rate limiting. Expo Updates sends app version and platform only.

## Review notes (App Review Information)

- No sign-in required. All content is reachable from the first screen.
- Lyrics are user-contributed and public-domain hymn texts; rights requests are handled at https://lyriqa.tibeblabs.com/rights.
- Contact: support@tibeblabs.com

## Screenshots

Ready to upload from `store/screenshots/framed/`, 1320×2868 (6.9" iPhone), in this order:

1. `1-reader-light.png` — song reader, light
2. `2-reader-dark.png` — song reader, dark
3. `3-search.png` — search results
4. `4-browse.png` — home with catalog counts
5. `5-library.png` — favorites
6. `6-settings.png` — typeface, theme, language

The app is iPhone-only (`supportsTablet: false`), so no iPad set is needed.

To regenerate: start the web build against production, capture, frame.

```
EXPO_PUBLIC_API_URL=https://lyriqa.tibeblabs.com/api/v1 npx expo start --web --port 8082
node scripts/store-screenshots.mjs
zsh scripts/frame-screenshots.sh
```
