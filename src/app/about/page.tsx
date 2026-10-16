import Link from "next/link";

export const metadata = { title: "ስለ እኛ" };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-2xl py-14">
      <h1 className="font-serif text-3xl font-bold">ስለ ሊሪቃ · About Lyriqa</h1>
      <div className="mt-6 flex flex-col gap-4 leading-8">
        <p>
          <span className="font-serif">ሊሪቃ (Lyriqa)</span> የመዝሙር ግጥሞች ቤተ መዛግብት ነው —
          በአማርኛ፣ በትግርኛ እና በአፋን ኦሮሞ የተዘመሩ መዝሙሮችን ግጥም በቀላሉ ለማግኘት፣
          ለማንበብ እና ለማጋራት የተሠራ።
        </p>
        <p>
          ይዘቱ በማኅበረሰብ አስተዋጽዎ ያድጋል፦ የሚያውቁትን መዝሙር{" "}
          <Link href="/contribute" className="text-accent hover:underline">
            ያበርክቱ
          </Link>
          ፣ ስህተት ካዩም እርማት ይጠቁሙ። የቀረበው ሁሉ በአስተዳዳሪ ተገምግሞ ይታተማል።
        </p>
        <p className="text-sm text-muted">
          ፍለጋው በግዕዝም በላቲንም ፊደል ይሠራል — “እዩልኝ” ወይም “eyulign” ብለው ይፈልጉ።
        </p>
      </div>
    </div>
  );
}
