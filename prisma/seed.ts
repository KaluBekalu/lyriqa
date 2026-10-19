import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { buildSearchText } from "../src/lib/translit";
import { stripSectionHeaders } from "../src/lib/lyrics";
import { ARTISTS, LANGUAGES, CATEGORIES, CATEGORY_GROUPS } from "./seed-data";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  // Seed languages
  const languageIds: Record<string, string> = {};
  for (const l of LANGUAGES) {
    const lang = await prisma.language.upsert({
      where: { code: l.code },
      update: {},
      create: {
        id: `seed-lang-${l.code}`,
        code: l.code,
        name: l.name,
        nameLatin: l.nameLatin,
        approved: l.approved,
        builtin: l.builtin,
      },
    });
    languageIds[l.code] = lang.id;
  }

  const groupIds: Record<string, string> = {};
  for (const g of CATEGORY_GROUPS) {
    const group = await prisma.categoryGroup.upsert({
      where: { slug: g.slug },
      update: { name: g.name, nameLatin: g.nameLatin, singleChoice: g.singleChoice },
      create: g,
    });
    groupIds[g.slug] = group.id;
  }

  for (const c of CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, nameLatin: c.nameLatin },
      create: { ...c, groupId: groupIds.theme },
    });
  }

  for (const a of ARTISTS) {
    const artist = await prisma.artist.upsert({
      where: { slug: a.slug },
      update: { name: a.name, nameLatin: a.nameLatin, type: a.type, bio: a.bio },
      create: {
        slug: a.slug,
        name: a.name,
        nameLatin: a.nameLatin,
        type: a.type,
        bio: a.bio,
      },
    });

    const allSongs: Array<{
      song: (typeof a.albums)[number]["songs"][number];
      albumId: string | null;
    }> = [];

    for (const al of a.albums) {
      const album = await prisma.album.upsert({
        where: { slug: al.slug },
        update: { title: al.title, titleLatin: al.titleLatin, year: al.year },
        create: {
          slug: al.slug,
          title: al.title,
          titleLatin: al.titleLatin,
          year: al.year,
          artistId: artist.id,
        },
      });
      for (const s of al.songs) allSongs.push({ song: s, albumId: album.id });
    }
    for (const s of a.looseSongs ?? []) allSongs.push({ song: s, albumId: null });

    for (const { song: s, albumId } of allSongs) {
      const searchText = buildSearchText(
        s.title,
        s.titleLatin,
        a.name,
        a.nameLatin,
        stripSectionHeaders(s.body)
      );
      const created = await prisma.song.upsert({
        where: { slug: s.slug },
        update: { title: s.title, body: s.body, searchText },
        create: {
          slug: s.slug,
          title: s.title,
          titleLatin: s.titleLatin,
          body: s.body,
          languageId: languageIds[s.language.toLowerCase()],
          trackNo: s.trackNo,
          durationSec: s.durationSec,
          youtubeUrl: s.youtubeUrl,
          searchText,
          artistId: artist.id,
          albumId,
        },
      });
      for (const catSlug of s.categories) {
        const cat = await prisma.category.findUnique({ where: { slug: catSlug } });
        if (cat) {
          await prisma.songCategory.upsert({
            where: {
              songId_categoryId: { songId: created.id, categoryId: cat.id },
            },
            update: {},
            create: { songId: created.id, categoryId: cat.id },
          });
        }
      }
    }
  }

  const email = process.env.ADMIN_EMAIL ?? "admin@lyriqa.local";
  const password = process.env.ADMIN_PASSWORD ?? "change-me-now";
  await prisma.adminUser.upsert({
    where: { email },
    update: {},
    create: {
      email,
      name: "Admin",
      passwordHash: await bcrypt.hash(password, 10),
    },
  });

  const [songs, artists, albums, categories] = await Promise.all([
    prisma.song.count(),
    prisma.artist.count(),
    prisma.album.count(),
    prisma.category.count(),
  ]);
  console.log({ songs, artists, albums, categories, admin: email });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
