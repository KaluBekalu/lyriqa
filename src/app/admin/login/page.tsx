import { LoginForm } from "./LoginForm";
import { getTranslations } from "next-intl/server";

export const metadata = { title: "Admin Login" };

export default async function AdminLoginPage({
  searchParams,
}: PageProps<"/admin/login">) {
  const sp = await searchParams;
  const from = typeof sp.from === "string" ? sp.from : "/admin";
  const t = await getTranslations("admin.login");

  return (
    <div className="mx-auto max-w-sm py-24">
      <h1 className="font-serif text-2xl font-bold">{t("heading")}</h1>
      <p className="mt-1 text-sm text-muted">{t("subtitle")}</p>
      <div className="mt-8">
        <LoginForm from={from} />
      </div>
    </div>
  );
}
