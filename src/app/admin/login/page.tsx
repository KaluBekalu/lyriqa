import { LoginForm } from "./LoginForm";

export const metadata = { title: "Admin Login" };

export default async function AdminLoginPage({
  searchParams,
}: PageProps<"/admin/login">) {
  const sp = await searchParams;
  const from = typeof sp.from === "string" ? sp.from : "/admin";

  return (
    <div className="mx-auto max-w-sm py-24">
      <h1 className="font-serif text-2xl font-bold">አስተዳዳሪ መግቢያ</h1>
      <p className="mt-1 text-sm text-muted">Admin sign in</p>
      <div className="mt-8">
        <LoginForm from={from} />
      </div>
    </div>
  );
}
