export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { CategoryManager } from "@/components/admin/CategoryManager";

export const metadata = { title: "Admin · ምድቦች" };

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { nameLatin: "asc" },
    include: { _count: { select: { songs: true } } },
  });

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold">ምድቦች</h1>
      <p className="mt-1 text-sm text-muted">
        የመዝሙር ጭብጦችን ይፍጠሩ፣ ያርትዑ፣ ይሰርዙ። መዝሙር ላይ ምድብ መመደብ በመዝሙሩ አርትዕ ገጽ ነው።
      </p>
      <div className="mt-8">
        <CategoryManager
          categories={categories.map((c) => ({
            id: c.id,
            name: c.name,
            nameLatin: c.nameLatin,
            songCount: c._count.songs,
          }))}
        />
      </div>
    </div>
  );
}
