import { cache } from "react";
import { prisma } from "@/lib/db";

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
