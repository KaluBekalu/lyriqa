"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { coverColors } from "@/lib/cover";
import { isExactArtist, keyArtists, matchArtists, type PickerArtist } from "@/lib/artistMatch";

export type ArtistType = "SINGER" | "CHOIR";

/** What the form ends up with: an existing artist, or a new name to create. */
export type ArtistChoice =
  | { kind: "existing"; artist: PickerArtist }
  | { kind: "new"; name: string; type: ArtistType };

export function choiceType(c: ArtistChoice | null): ArtistType | null {
  return !c ? null : c.kind === "existing" ? c.artist.type : c.type;
}

const inputCls =
  "w-full border border-rule bg-white/60 px-3 py-2 text-sm focus:border-accent focus:outline-none";

/**
 * Search-as-you-type singer field with a Singer / Choir tab. Matches either
 * script. With `allowNew`, a name that isn't found can be added as a new
 * singer or choir (whichever tab is active).
 *
 * Posts `artistId` (empty for a new name), `artistName` and `artistType`.
 */
export function ArtistPicker({
  artists,
  value,
  onChange,
  allowNew = false,
  readOnly = false,
  error,
  inputId = "artist",
}: {
  artists: PickerArtist[];
  value: ArtistChoice | null;
  onChange: (choice: ArtistChoice | null) => void;
  allowNew?: boolean;
  readOnly?: boolean;
  error?: string;
  inputId?: string;
}) {
  const t = useTranslations("picker");
  const listId = useId();
  const [tab, setTab] = useState<ArtistType>(choiceType(value) ?? "SINGER");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const keyed = useMemo(() => keyArtists(artists), [artists]);
  const ofTab = useMemo(() => keyed.filter((a) => a.type === tab), [keyed, tab]);
  const matches = useMemo(() => matchArtists(ofTab, query), [ofTab, query]);
  // A name typed under the wrong tab still exists — say so instead of offering a duplicate.
  const otherTabHit = useMemo(
    () => (query.trim() && matches.length === 0 ? matchArtists(keyed, query, 1)[0] : undefined),
    [keyed, matches.length, query]
  );
  const canCreate = allowNew && query.trim().length > 1 && !isExactArtist(keyed, query);
  const options = matches.length + (canCreate ? 1 : 0);

  useEffect(() => setActive(0), [query, tab]);

  const type = choiceType(value);
  useEffect(() => {
    if (type) setTab(type);
  }, [type]);

  function pick(i: number) {
    if (i < matches.length) onChange({ kind: "existing", artist: matches[i] });
    else if (canCreate) onChange({ kind: "new", name: query.trim(), type: tab });
    setQuery("");
    setOpen(false);
  }

  const tabs = (
    <div role="tablist" aria-label={t("typeAria")} className="mb-2 flex w-fit border-[1.5px] border-ink">
      {(["SINGER", "CHOIR"] as const).map((k, i) => (
        <button
          key={k}
          type="button"
          role="tab"
          aria-selected={tab === k}
          disabled={readOnly}
          onClick={() => {
            setTab(k);
            if (value?.kind === "new") onChange({ ...value, type: k });
            else if (value?.kind === "existing" && value.artist.type !== k) onChange(null);
            inputRef.current?.focus();
          }}
          className={`px-4 py-1.5 text-sm ${i > 0 ? "border-l-[1.5px] border-ink" : ""} ${
            tab === k ? "bg-ink text-paper" : "bg-paper hover:bg-paper-deep"
          }`}
        >
          {k === "SINGER" ? t("singer") : t("choir")}
        </button>
      ))}
    </div>
  );

  const hidden = (
    <>
      <input type="hidden" name="artistId" value={value?.kind === "existing" ? value.artist.id : ""} />
      <input
        type="hidden"
        name="artistName"
        value={value ? (value.kind === "existing" ? value.artist.name : value.name) : ""}
      />
      <input type="hidden" name="artistType" value={type ?? tab} />
    </>
  );

  if (value) {
    const name = value.kind === "existing" ? value.artist.name : value.name;
    const latin = value.kind === "existing" ? value.artist.nameLatin : "";
    const { bg, fg } = coverColors(value.kind === "existing" ? value.artist.slug : name);
    return (
      <div>
        {tabs}
        {hidden}
        <div className="flex items-center gap-3 border border-rule bg-white/60 px-3 py-2">
          <span
            aria-hidden
            className="flex h-8 w-8 shrink-0 items-center justify-center border-[1.5px] border-ink font-serif font-bold"
            style={{ background: bg, color: fg }}
          >
            {name.slice(0, 1)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium">{name}</span>
            <span className="block truncate text-xs text-muted">
              {value.kind === "new" ? t("newBadge") : latin !== name ? latin : ""}
            </span>
          </span>
          {!readOnly && (
            <button
              type="button"
              onClick={() => {
                onChange(null);
                setQuery(value.kind === "new" ? value.name : "");
                setTimeout(() => inputRef.current?.focus(), 0);
              }}
              className="text-sm text-accent hover:underline"
            >
              {t("change")}
            </button>
          )}
        </div>
        {error && <p className="mt-1 text-xs text-accent">{error}</p>}
      </div>
    );
  }

  return (
    <div>
      {tabs}
      {hidden}
      <div
        className="relative"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
        }}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          autoComplete="off"
          value={query}
          placeholder={tab === "SINGER" ? t("searchSinger") : t("searchChoir")}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
              setActive((a) => Math.min(a + 1, options - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => Math.max(a - 1, 0));
            } else if (e.key === "Enter") {
              // never submit the surrounding form from the search box
              e.preventDefault();
              if (open && options > 0) pick(active);
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
          className={inputCls}
        />
        {open && (
          <ul
            id={listId}
            role="listbox"
            className="absolute inset-x-0 z-30 mt-1 max-h-80 overflow-auto border-[1.5px] border-ink bg-paper shadow-[3px_3px_0_var(--ink)]"
          >
            {matches.map((a, i) => (
              <li
                key={a.id}
                role="option"
                aria-selected={active === i}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(i)}
                className={`flex cursor-pointer items-baseline gap-2 px-3 py-2 text-sm ${
                  active === i ? "bg-paper-deep" : ""
                }`}
              >
                <span className="font-medium">{a.name}</span>
                {a.nameLatin !== a.name && <span className="text-xs text-muted">{a.nameLatin}</span>}
              </li>
            ))}
            {matches.length === 0 && (
              <li className="px-3 py-2 text-sm text-muted">
                {otherTabHit
                  ? t("foundInOtherTab", {
                      name: otherTabHit.name,
                      tab: otherTabHit.type === "CHOIR" ? t("choir") : t("singer"),
                    })
                  : query.trim()
                    ? allowNew
                      ? t("noMatchCreate")
                      : t("noMatchAdmin")
                    : t("startTyping")}
              </li>
            )}
            {canCreate && (
              <li
                role="option"
                aria-selected={active === matches.length}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(matches.length)}
                onClick={() => pick(matches.length)}
                className={`cursor-pointer border-t border-rule px-3 py-2 text-sm text-accent ${
                  active === matches.length ? "bg-paper-deep" : ""
                }`}
              >
                {tab === "SINGER"
                  ? t("createSinger", { name: query.trim() })
                  : t("createChoir", { name: query.trim() })}
              </li>
            )}
          </ul>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-accent">{error}</p>}
    </div>
  );
}
