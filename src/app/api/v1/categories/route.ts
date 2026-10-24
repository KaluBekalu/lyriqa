import { listCategoryGroups } from "@/lib/api/catalog";
import { ok, withApi } from "@/lib/api/respond";

export const GET = withApi(async () =>
  ok(await listCategoryGroups(), { cache: "catalog" })
);
