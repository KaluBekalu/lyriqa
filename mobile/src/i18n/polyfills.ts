/**
 * Hermes ships Intl.Collator, NumberFormat and DateTimeFormat but not
 * Intl.PluralRules, which ICU `{count, plural, …}` messages need. Without it
 * intl-messageformat throws and i18next-icu falls back to the raw message
 * text ("{count, plural, one {Song} other {Songs}}" on screen).
 *
 * The polyfills install themselves only when the API is missing, so this is a
 * no-op in Node (Jest) and on web. Import this module before i18n initialises.
 */
import "@formatjs/intl-getcanonicallocales/polyfill.js";
import "@formatjs/intl-locale/polyfill.js";
import "@formatjs/intl-pluralrules/polyfill.js";
import "@formatjs/intl-pluralrules/locale-data/en.js";
import "@formatjs/intl-pluralrules/locale-data/am.js";
