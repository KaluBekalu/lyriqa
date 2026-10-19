"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

type Language = {
  id: string;
  code: string;
  name: string;
  nameLatin: string;
};

const inputCls =
  "border-[1.5px] border-rule bg-white/70 px-3 py-1.5 text-sm focus:border-accent focus:outline-none w-full";

export function LanguageDecisionPanel({
  proposedName,
  languages,
}: {
  proposedName: string;
  languages: Language[];
}) {
  const t = useTranslations("admin.languages");
  const [action, setAction] = useState<"create" | "map">("create");
  const [langName, setLangName] = useState(proposedName);

  return (
    <div className="mb-6 border border-accent/40 bg-accent/5 px-5 py-4">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-accent">
        {t("proposedTitle")}
      </p>

      {/* Language action selector */}
      <div className="mb-4 flex gap-4">
        <label className="flex items-center gap-1.5 text-sm">
          <input
            type="radio"
            name="languageAction"
            value="create"
            checked={action === "create"}
            onChange={() => setAction("create")}
            className="accent-[#96271a]"
          />
          {t("approveAsNew")}
        </label>
        <label className="flex items-center gap-1.5 text-sm">
          <input
            type="radio"
            name="languageAction"
            value="map"
            checked={action === "map"}
            onChange={() => setAction("map")}
            className="accent-[#96271a]"
          />
          {t("mapToExisting")}
        </label>
      </div>

      {action === "create" && (
        <div className="grid gap-3 sm:grid-cols-2">
          {/* Hidden field to carry the payload's native name to the action */}
          <input
            type="hidden"
            name="_payloadLanguageName"
            value={proposedName}
          />
          <div>
            <label className="mb-1 block text-xs text-muted">
              {t("nativeNameLabel")}
            </label>
            <input
              name="languageName"
              value={langName}
              onChange={(e) => setLangName(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted">
              {t("latinNameLabel")} *
            </label>
            <input
              name="languageNameLatin"
              placeholder="e.g. Gurage"
              className={inputCls}
              required
            />
          </div>
        </div>
      )}

      {action === "map" && (
        <div>
          <label className="mb-1 block text-xs text-muted">
            {t("mapToExisting")}
          </label>
          <select name="languageId" className={`${inputCls} cursor-pointer`} defaultValue="">
            <option value="" disabled>
              — {t("mapToExisting")} —
            </option>
            {languages.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name} ({l.nameLatin}) · {l.code}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
