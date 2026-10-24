import { ok, withApi } from "@/lib/api/respond";

export const GET = withApi(async () => ok({ ok: true }));
