import Link from "next/link";

export const metadata = { title: "የመብት ጥያቄ · Rights & Takedown" };

const CONTACT = "kalubekalu1@gmail.com";

export default function RightsPage() {
  return (
    <div className="mx-auto max-w-2xl py-14">
      <h1 className="font-serif text-3xl font-bold">የመብት ጥያቄ · Rights</h1>

      <div className="mt-6 flex flex-col gap-4 leading-8">
        <p>
          <span className="font-serif">ሊሪካ (Lyrica)</span> ያለ ትርፍ የሚሠራ የማኅበረሰብ ማህደር
          ነው። የእያንዳንዱ መዝሙር ግጥም መብት የደራሲው/የዘማሪው ነው። ግጥሞችን የምናሳየው
          ከሕዝብ ቅርስ የሆኑትን፣ ፈቃድ የተገኘላቸውን ወይም በማኅበረሰብ አስተዋጽዎ የመጡትን
          ነው።
        </p>

        <div className="border-[1.5px] border-ink bg-paper-deep/50 p-6">
          <h2 className="font-serif text-xl font-bold">የመብት ባለቤት ነዎት?</h2>
          <p className="mt-2 text-sm leading-7">
            መዝሙርዎ እዚህ እንዳይታይ ከፈለጉ — ወይም በተቃራኒው እንዲታይ ፈቃድ መስጠት
            ከፈለጉ — ይጻፉልን፦{" "}
            <a href={`mailto:${CONTACT}`} className="text-accent hover:underline">
              {CONTACT}
            </a>
          </p>
          <p className="mt-2 text-sm text-muted">
            የማስወገድ ጥያቄዎችን በ48 ሰዓት ውስጥ እንፈጽማለን። ፈቃድ ሲሰጡን ስምዎ በመዝሙሩ
            ገጽ ላይ በምስጋና ይጠቀሳል።
          </p>
        </div>

        <p className="text-sm text-muted">
          English: Lyrica is a non-commercial community archive. Lyrics are the
          copyright of their authors. If you are a rights holder and want your
          work removed (or want to grant permission for it to appear), email{" "}
          <a href={`mailto:${CONTACT}`} className="text-accent hover:underline">
            {CONTACT}
          </a>{" "}
          — takedown requests are honored within 48 hours.
        </p>

        <p className="text-sm">
          ለተገለበጡ ግጥሞች ምንጫችን የ{" "}
          <a
            href="https://wikimezmur.org"
            target="_blank"
            rel="noreferrer"
            className="text-accent hover:underline"
          >
            WikiMezmur
          </a>{" "}
          ማኅበረሰብ ሥራ ነው — እናመሰግናለን።{" "}
          <Link href="/about" className="text-accent hover:underline">
            ስለ እኛ →
          </Link>
        </p>
      </div>
    </div>
  );
}
