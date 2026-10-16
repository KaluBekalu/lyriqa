"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { login, type LoginState } from "@/lib/actions/auth";

const inputCls =
  "w-full border border-rule bg-white/60 px-3 py-2 text-sm focus:border-accent focus:outline-none";

export function LoginForm({ from }: { from: string }) {
  const t = useTranslations("admin.login");
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    login,
    {}
  );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="from" value={from} />
      {state.error && (
        <p className="border border-accent/50 bg-accent/5 px-4 py-3 text-sm text-accent">
          {state.error}
        </p>
      )}
      <div>
        <label className="mb-1 block text-sm" htmlFor="email">
          {t("emailLabel")}
        </label>
        <input id="email" name="email" type="email" required className={inputCls} />
      </div>
      <div>
        <label className="mb-1 block text-sm" htmlFor="password">
          {t("passwordLabel")}
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          className={inputCls}
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="btn btn-primary px-6 py-2.5 disabled:opacity-50"
      >
        {pending ? t("submitting") : t("submit")}
      </button>
    </form>
  );
}
