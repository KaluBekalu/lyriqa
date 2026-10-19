import { cache } from "react";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

export const getLanguages = cache(async () => {
  return prisma.language.findMany({
    orderBy: { nameLatin: "asc" },
  });
});

export const getApprovedLanguages = cache(async () => {
  return prisma.language.findMany({
    where: { approved: true },
    orderBy: { nameLatin: "asc" },
  });
});
