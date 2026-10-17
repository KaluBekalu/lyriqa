"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { createSession, destroySession } from "@/lib/auth";
import { getTranslations } from "next-intl/server";

export type LoginState = { error?: string };

export async function login(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const from = String(formData.get("from") ?? "/admin");

  const admin = await prisma.adminUser.findUnique({ where: { email } });
  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) {
    const t = await getTranslations("admin.login");
    return { error: t("invalidCredentials") };
  }

  await createSession(admin.id);
  redirect(from.startsWith("/admin") ? from : "/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}
