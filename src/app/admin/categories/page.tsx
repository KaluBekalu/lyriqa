export const dynamic = "force-dynamic";

import { prisma } from "@/lib/db";
import { CategoryGroupManager } from "@/components/admin/CategoryGroupManager";

export const metadata = { title: "Admin · ምድቦች" };

export default async function AdminCategoriesPage() {
  const groups = await prisma.categoryGroup.findMany({
    orderBy: { nameLatin: "asc" },
    include: {
      categories: {
        orderBy: { nameLatin: "asc" },
        include: { _count: { select: { songs: true } } },
      },
    },
  });

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold">ምድቦች</h1>
      <p className="mt-1 text-sm text-muted">
        ምድቦች በቡድን (ገጽታ፣ ቅኝት፣ ምት፣ ዘውግ…) ይደራጃሉ። መዝሙር መጨመር/ማስወገድ በየምድቡ ገጽ ነው።
      </p>
      <div className="mt-8">
        <CategoryGroupManager
          groups={groups.map((g) => ({
            id: g.id,
            name: g.name,
            nameLatin: g.nameLatin,
            singleChoice: g.singleChoice,
            categories: g.categories.map((c) => ({
              id: c.id,
              name: c.name,
              nameLatin: c.nameLatin,
              songCount: c._count.songs,
            })),
          }))}
        />
      </div>
    </div>
  );
}
