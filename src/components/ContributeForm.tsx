"use client";

import { useActionState } from "react";
import { submitContribution, type SubmitState } from "@/lib/actions/submit";

type Prefill = {
  songSlug?: string;
  title?: string;
  artistName?: string;
  albumTitle?: string;
  language?: string;
  body?: string;
  youtubeUrl?: string;
};

const inputCls =
  "w-full border border-rule bg-white/60 px-3 py-2 text-sm focus:border-accent focus:outline-none";
const labelCls = "mb-1 block text-sm font-medium";

function Err({ errors, k }: { errors?: Record<string, string>; k: string }) {
  if (!errors?.[k]) return null;
  return <p className="mt-1 text-xs text-accent">{errors[k]}</p>;
}

export function ContributeForm({ prefill = {} as Prefill }) {
  const isCorrection = Boolean(prefill.songSlug);
  const [state, formAction, pending] = useActionState<SubmitState, FormData>(
    submitContribution,
    { status: "idle" }
  );

  if (state.status === "ok") {
    return (
      <div className="border border-rule bg-paper-deep/50 p-8 text-center">
        <p className="font-serif text-2xl">እናመሰግናለን! 🙏</p>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted">
          አስተዋጽዎዎ ደርሷል። አስተዳዳሪ ከገመገመው እና ካጸደቀው በኋላ በድረ-ገጹ ላይ ይታያል —
          አብዛኛውን ጊዜ በጥቂት ቀናት ውስጥ።
        </p>
      </div>
    );
  }

  const errors = state.status === "error" ? state.errors : undefined;

  return (
    <form action={formAction} className="flex max-w-xl flex-col gap-5">
      <input type="hidden" name="kind" value={isCorrection ? "CORRECTION" : "NEW_SONG"} />
      {prefill.songSlug && (
        <input type="hidden" name="songSlug" value={prefill.songSlug} />
      )}
      {/* honeypot — hidden from humans */}
      <div className="hidden" aria-hidden>
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {errors?.form && (
        <p className="border border-accent/50 bg-accent/5 px-4 py-3 text-sm text-accent">
          {errors.form}
        </p>
      )}

      <div>
        <label className={labelCls} htmlFor="title">
          የመዝሙሩ ርዕስ <span className="text-accent">*</span>
        </label>
        <input
          id="title"
          name="title"
          defaultValue={prefill.title}
          className={inputCls}
          placeholder="ለምሳሌ፦ እዩልኝ"
        />
        <Err errors={errors} k="title" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="artistName">
            ዘማሪ / መዘምራን {!isCorrection && <span className="text-accent">*</span>}
          </label>
          <input
            id="artistName"
            name="artistName"
            defaultValue={prefill.artistName}
            readOnly={isCorrection}
            className={`${inputCls} ${isCorrection ? "opacity-60" : ""}`}
          />
          <Err errors={errors} k="artistName" />
        </div>
        <div>
          <label className={labelCls} htmlFor="albumTitle">
            አልበም <span className="text-muted">(አማራጭ)</span>
          </label>
          <input
            id="albumTitle"
            name="albumTitle"
            defaultValue={prefill.albumTitle}
            className={inputCls}
          />
        </div>
      </div>

      <div>
        <label className={labelCls} htmlFor="language">
          ቋንቋ <span className="text-accent">*</span>
        </label>
        <select
          id="language"
          name="language"
          defaultValue={prefill.language ?? "AM"}
          className={inputCls}
        >
          <option value="AM">አማርኛ</option>
          <option value="TI">ትግርኛ</option>
          <option value="OM">Afaan Oromoo</option>
        </select>
        <Err errors={errors} k="language" />
      </div>

      <div>
        <label className={labelCls} htmlFor="body">
          ግጥም <span className="text-accent">*</span>
        </label>
        <p className="mb-2 text-xs text-muted">
          አንጓዎችን በባዶ መስመር ይለያዩ። የአዝማች አንጓ መጀመሪያ ላይ <code>[chorus]</code> ይጻፉ።
        </p>
        <textarea
          id="body"
          name="body"
          rows={14}
          defaultValue={prefill.body}
          className={`${inputCls} font-serif leading-7`}
          placeholder={"የመጀመሪያ አንጓ…\n\n[chorus]\nአዝማች…"}
        />
        <Err errors={errors} k="body" />
      </div>

      <div>
        <label className={labelCls} htmlFor="youtubeUrl">
          የዩቲዩብ አገናኝ <span className="text-muted">(አማራጭ)</span>
        </label>
        <input
          id="youtubeUrl"
          name="youtubeUrl"
          defaultValue={prefill.youtubeUrl}
          className={inputCls}
          placeholder="https://youtube.com/watch?v=…"
        />
        <Err errors={errors} k="youtubeUrl" />
      </div>

      <fieldset className="border-t border-rule pt-5">
        <p className="mb-3 text-sm text-muted">
          ስለ እርስዎ <span className="text-xs">(አማራጭ — ለምስጋና ብቻ)</span>
        </p>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={labelCls} htmlFor="contributorName">
              ስም
            </label>
            <input id="contributorName" name="contributorName" className={inputCls} />
          </div>
          <div>
            <label className={labelCls} htmlFor="contributorEmail">
              ኢሜይል
            </label>
            <input id="contributorEmail" name="contributorEmail" className={inputCls} />
            <Err errors={errors} k="contributorEmail" />
          </div>
        </div>
      </fieldset>

      <label className="flex items-start gap-2 text-sm leading-6">
        <input type="checkbox" name="rightsAffirmed" className="mt-1.5 accent-[#96271a]" />
        <span>
          ይህን ግጥም የማጋራት መብት እንዳለኝ አረጋግጣለሁ (የራሴ ሥራ ነው፣ ፈቃድ አለኝ ወይም
          የሕዝብ ቅርስ ነው)።
        </span>
      </label>
      <Err errors={errors} k="rightsAffirmed" />

      <button
        type="submit"
        disabled={pending}
        className="btn btn-primary self-start px-6 py-2.5 disabled:opacity-50"
      >
        {pending ? "በመላክ ላይ…" : isCorrection ? "እርማቱን ላክ" : "መዝሙሩን ላክ"}
      </button>
    </form>
  );
}
