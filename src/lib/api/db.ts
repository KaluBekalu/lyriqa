// Prisma client for the public API, connected as the least-privilege
// lyriqa_api_ro role (DATABASE_URL_API). Lazy: nothing happens at import
// time, so builds and tests need no database env.
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForApiPrisma = globalThis as unknown as {
  apiPrisma?: PrismaClient;
};

function connectionString(): string {
  const url = process.env.DATABASE_URL_API;
  if (url) return url;
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "DATABASE_URL_API is not set. In production the API must run on the lyriqa_api_ro role, never the full-access client."
    );
  }
  const fallback = process.env.DATABASE_URL;
  if (!fallback) {
    throw new Error("Neither DATABASE_URL_API nor DATABASE_URL is set.");
  }
  console.warn(
    "api/db: DATABASE_URL_API not set — falling back to DATABASE_URL (allowed outside production only)."
  );
  return fallback;
}

function getClient(): PrismaClient {
  if (!globalForApiPrisma.apiPrisma) {
    globalForApiPrisma.apiPrisma = new PrismaClient({
      adapter: new PrismaPg({ connectionString: connectionString() }),
    });
  }
  return globalForApiPrisma.apiPrisma;
}

export const apiPrisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    // Promise machinery probes `then` when the proxy crosses an await;
    // that must not construct the client.
    if (prop === "then") return undefined;
    const client = getClient();
    const value = client[prop as keyof PrismaClient];
    return typeof value === "function" ? value.bind(client) : value;
  },
});
