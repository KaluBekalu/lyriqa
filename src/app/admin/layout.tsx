import Link from "next/link";
import { getAdmin } from "@/lib/auth";
import { logout } from "@/lib/actions/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getAdmin();

  return (
    <div className="py-8">
      {admin && (
        <div className="mb-8 flex items-baseline gap-6 border-b-2 border-accent pb-3">
          <span className="font-serif font-semibold text-accent">
            አስተዳዳሪ
          </span>
          <nav className="flex flex-wrap gap-4 text-sm">
            <Link href="/admin" className="hover:text-accent">
              ዳሽቦርድ
            </Link>
            <Link href="/admin/submissions" className="hover:text-accent">
              ገቢ አስተዋጽዎች
            </Link>
            <Link href="/admin/songs" className="hover:text-accent">
              መዝሙሮች
            </Link>
            <Link href="/admin/artists" className="hover:text-accent">
              ዘማርያን
            </Link>
          </nav>
          <form action={logout} className="ml-auto">
            <button type="submit" className="text-sm text-muted hover:text-accent">
              ውጣ · {admin.email}
            </button>
          </form>
        </div>
      )}
      {children}
    </div>
  );
}
