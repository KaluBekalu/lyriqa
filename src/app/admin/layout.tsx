import { getAdmin } from "@/lib/auth";
import { logout } from "@/lib/actions/auth";
import { AdminNav } from "@/components/admin/AdminNav";
import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";

export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
  itunes: null,
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getAdmin();
  const t = await getTranslations("admin.nav");

  return (
    <div className="py-8">
      {admin && (
        <div className="mb-8 flex items-baseline gap-6 border-b-2 border-accent pb-3">
          <span className="font-serif font-semibold text-accent">
            {t("adminLabel")}
          </span>
          <AdminNav />
          <form action={logout} className="ml-auto">
            <button type="submit" className="text-sm text-muted hover:text-accent">
              {t("logout", { email: admin.email })}
            </button>
          </form>
        </div>
      )}
      {children}
    </div>
  );
}
