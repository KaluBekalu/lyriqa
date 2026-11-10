// Analytics event names and payloads shared by the website and the mobile app,
// so the two surfaces report into the same PostHog funnels. Only catalogue
// facts go in here (slugs, counts, settings); never anything a user typed into
// a form, and never an identifier for the person.

export const EVENTS = {
  songViewed: "song_viewed",
  searched: "searched",
  favoriteToggled: "favorite_toggled",
  songShared: "song_shared",
  songPresented: "song_presented",
  songPrinted: "song_printed",
  contributionSubmitted: "contribution_submitted",
  appStoreClicked: "app_store_clicked",
} as const;

export type EventName = (typeof EVENTS)[keyof typeof EVENTS];

export type AppStore = "ios" | "android";
export type AppStorePlacement = "footer" | "home" | "app_page" | "get";

export type EventProps = {
  [EVENTS.songViewed]: { slug: string; artist: string; language: string; lyrics_visible: boolean };
  /** `query` is what the user typed; it is the whole point of the event. */
  [EVENTS.searched]: { query: string; songs: number; artists: number; albums: number };
  [EVENTS.favoriteToggled]: { slug: string; on: boolean };
  [EVENTS.songShared]: { slug: string };
  [EVENTS.songPresented]: { slug: string };
  [EVENTS.songPrinted]: { slug: string };
  [EVENTS.contributionSubmitted]: { kind: "new" | "correction" | "album" | "album_correction" };
  /** Website only: a store link was followed. `placement` is where on the site;
   *  "get" is the /get short link, captured server-side. */
  [EVENTS.appStoreClicked]: { store: AppStore; placement: AppStorePlacement };
};
