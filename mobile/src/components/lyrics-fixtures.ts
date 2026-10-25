// Lyric bodies exercising the section grammar (see packages/core/src/lyrics.ts).

/** Windows line endings, trailing blank lines, a repeated chorus. */
export const CRLF_WITH_CHORUS =
  "እዩልኝ ጌታዬን\r\nበክብር የሚመጣውን\r\n\r\n[chorus x2]\r\nሃሌ ሉያ ሃሌ ሉያ\r\nለአምላኬ ምስጋና\r\n\r\n\r\n";

/** Three headerless stanzas → verses numbered 1..3. */
export const THREE_VERSES = "አንድ መስመር\nሁለት መስመር\n\nሦስት መስመር\nአራት መስመር\n\nአምስት መስመር\nስድስት መስመር";

/** One-off custom section label. */
export const CUSTOM_LABEL = "[: ላቤል]\nየተለየ ክፍል";

/** A bridge: labeled but not highlighted. */
export const BRIDGE = "ቁጥር መስመር\n\n[bridge]\nድልድይ መስመር";

export const EMPTY = "";
