import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-32 text-center">
      <p className="font-serif text-6xl text-accent/60">፬፻፬</p>
      <h1 className="mt-4 font-serif text-2xl font-bold">ገጹ አልተገኘም</h1>
      <p className="mt-2 text-sm text-muted">
        የፈለጉት ገጽ የለም ወይም ተዛውሯል።
      </p>
      <div className="mt-8 flex justify-center gap-4 text-sm">
        <Link href="/" className="text-accent hover:underline">
          ← ወደ መነሻ
        </Link>
        <Link href="/search" className="text-accent hover:underline">
          ፍለጋ
        </Link>
      </div>
    </div>
  );
}
