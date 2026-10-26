"use client";

import { createContext, useContext, useEffect, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import type { BulkResult } from "@/lib/actions/bulk";

type Selection = {
  ids: string[];
  selected: Set<string>;
  toggle: (id: string) => void;
  setAll: (on: boolean) => void;
  clear: () => void;
};

const Ctx = createContext<Selection | null>(null);
const useSelection = () => useContext(Ctx);

/** Holds which rows on the current page are ticked. A new page starts empty. */
export function BulkProvider({ ids, children }: { ids: string[]; children: ReactNode }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const pageKey = ids.join(",");
  useEffect(() => setSelected(new Set()), [pageKey]);

  const value: Selection = {
    ids,
    selected,
    toggle: (id) =>
      setSelected((s) => {
        const next = new Set(s);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      }),
    setAll: (on) => setSelected(on ? new Set(ids) : new Set()),
    clear: () => setSelected(new Set()),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

const box = "relative z-10 h-4 w-4 cursor-pointer accent-[var(--accent)] align-middle";

export function RowCheck({ id, label }: { id: string; label: string }) {
  const s = useSelection();
  if (!s) return null;
  return <input type="checkbox" aria-label={label} className={box} checked={s.selected.has(id)} onChange={() => s.toggle(id)} />;
}

export function SelectAll({ label }: { label: string }) {
  const s = useSelection();
  if (!s || s.ids.length === 0) return null;
  const all = s.selected.size === s.ids.length;
  return (
    <input
      type="checkbox"
      aria-label={label}
      className={box}
      checked={all}
      ref={(el) => {
        if (el) el.indeterminate = s.selected.size > 0 && !all;
      }}
      onChange={() => s.setAll(!all)}
    />
  );
}

export type BulkAction = {
  key: string;
  label: string;
  destructive?: boolean;
  /** Extra value the action needs, chosen in the bar before applying. */
  input?: { kind: "select"; placeholder: string; options: { value: string; label: string }[] } | { kind: "albums"; placeholder: string } | { kind: "year"; placeholder: string };
};

type AlbumsLoader = (ids: string[]) => Promise<{ albums?: { id: string; title: string; year: number | null }[]; error?: string }>;

/**
 * Bottom bar that appears once a row is ticked: pick an action (and its value),
 * apply it to the ticked rows, then refresh the list.
 */
export function BulkBar({
  noun,
  actions,
  run,
  loadAlbums,
}: {
  /** "{count, plural, one {# song} other {# songs}}"-style label, already a function of count. */
  noun: { one: string; other: string };
  actions: BulkAction[];
  run: (ids: string[], action: string, value?: string) => Promise<BulkResult>;
  loadAlbums?: AlbumsLoader;
}) {
  const t = useTranslations("admin.bulk");
  const s = useSelection();
  const router = useRouter();
  const [actionKey, setActionKey] = useState("");
  const [value, setValue] = useState("");
  const [albums, setAlbums] = useState<{ value: string; label: string }[] | null>(null);
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [pending, start] = useTransition();

  const count = s?.selected.size ?? 0;
  const action = actions.find((a) => a.key === actionKey);
  const ids = s ? [...s.selected] : [];
  const selectionKey = ids.sort().join(",");

  // Album choices depend on which songs are ticked (they must share a singer).
  useEffect(() => {
    if (action?.input?.kind !== "albums" || !loadAlbums || ids.length === 0) return;
    let live = true;
    setAlbums(null);
    setValue("");
    loadAlbums(ids).then((r) => {
      if (!live) return;
      if (r.error) {
        setMessage({ text: r.error, error: true });
        setAlbums([]);
      } else {
        setMessage(null);
        setAlbums((r.albums ?? []).map((a) => ({ value: a.id, label: a.year ? `${a.title} (${a.year})` : a.title })));
      }
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actionKey, selectionKey]);

  if (!s || (count === 0 && !message)) return null;

  const needsValue = action?.input && action.input.kind !== "year";
  const ready = Boolean(action) && count > 0 && (!needsValue || value !== "");
  const what = (n: number) => (n === 1 ? noun.one : noun.other).replace("#", String(n));

  function apply() {
    if (!action) return;
    start(async () => {
      const r = await run(ids, action.key, value || undefined);
      if (r.error) {
        setMessage({ text: r.error, error: true });
        return;
      }
      const parts = [t(action.destructive ? "doneDeleted" : "done", { what: what(r.changed ?? 0) })];
      if (r.skipped) parts.push(t("skipped", { n: r.skipped }));
      setMessage({ text: parts.join(" ") });
      setActionKey("");
      setValue("");
      s?.clear();
      router.refresh();
    });
  }

  const field = "h-9 border-[1.5px] border-paper/40 bg-ink px-2 text-sm text-paper focus:border-gold focus:outline-none";

  return (
    <div className="sticky bottom-4 z-30 mt-4" role="region" aria-label={t("bar")}>
      <div className="flex flex-wrap items-center gap-3 border-[1.5px] border-ink bg-ink px-4 py-3 text-paper shadow-[4px_4px_0_var(--accent)]">
        {count > 0 ? (
          <>
            <span className="text-sm font-semibold tabular-nums">{t("selected", { what: what(count) })}</span>
            <select
              aria-label={t("action")}
              value={actionKey}
              onChange={(e) => {
                setActionKey(e.target.value);
                setValue("");
                setMessage(null);
              }}
              className={field}
            >
              <option value="">{t("chooseAction")}</option>
              {actions.map((a) => (
                <option key={a.key} value={a.key}>
                  {a.label}
                </option>
              ))}
            </select>

            {action?.input?.kind === "select" && (
              <select aria-label={action.input.placeholder} value={value} onChange={(e) => setValue(e.target.value)} className={field}>
                <option value="">{action.input.placeholder}</option>
                {action.input.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            )}
            {action?.input?.kind === "albums" && albums && albums.length > 0 && (
              <select aria-label={action.input.placeholder} value={value} onChange={(e) => setValue(e.target.value)} className={`${field} max-w-72`}>
                <option value="">{action.input.placeholder}</option>
                {albums.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            )}
            {action?.input?.kind === "year" && (
              <input
                type="number"
                min={1900}
                max={2100}
                inputMode="numeric"
                placeholder={action.input.placeholder}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className={`${field} w-32`}
              />
            )}

            <button
              type="button"
              disabled={!ready || pending}
              onClick={() => (action?.destructive ? setConfirming(true) : apply())}
              className={`h-9 border-[1.5px] px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                action?.destructive ? "border-accent bg-accent text-paper hover:brightness-110" : "border-paper bg-paper text-ink hover:bg-gold hover:border-gold"
              }`}
            >
              {pending ? t("working") : t("apply")}
            </button>
            <button type="button" onClick={() => { s.clear(); setMessage(null); }} className="text-xs text-paper/70 underline underline-offset-4 hover:text-paper">
              {t("deselect")}
            </button>
          </>
        ) : null}
        {message && (
          <span role="status" className={`text-sm ${message.error ? "text-gold" : "text-paper/80"} ${count > 0 ? "basis-full sm:basis-auto" : ""}`}>
            {message.text}
            {count === 0 && (
              <button type="button" onClick={() => setMessage(null)} aria-label={t("dismiss")} className="ml-3 text-paper/60 hover:text-paper">
                ×
              </button>
            )}
          </span>
        )}
      </div>
      <ConfirmDialog
        open={confirming}
        title={t("confirmTitle", { what: what(count) })}
        message={t("confirmDelete")}
        confirmLabel={t("confirmOk")}
        cancelLabel={t("confirmCancel")}
        onConfirm={() => {
          setConfirming(false);
          apply();
        }}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
}
