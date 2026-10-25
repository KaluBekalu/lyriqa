import { getStats } from "@/lib/api/catalog";
import { ok, withApi } from "@/lib/api/respond";

export const GET = withApi(async () => ok(await getStats(), { cache: "catalog" }));
