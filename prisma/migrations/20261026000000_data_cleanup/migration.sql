-- Data cleanup: album and song titles, languages and lyrics.
-- Generated from a scan of the catalogue on 2026-10-26. Row updates are guarded by
-- the old value, so a row edited since then is left alone. Deletes only remove
-- albums that are still empty and one scraped page that isn't a song.
-- The search index (searchText) still holds the old titles; it only ever adds matches.

-- ሃሌሉያ · Latin: Halleluah
UPDATE "Album" SET "titleLatin" = 'Halleluah' WHERE slug = 'aster-abebe-haleluya' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ለምን · Latin: Lemin
UPDATE "Album" SET "titleLatin" = 'Lemin' WHERE slug = 'arenet-kebede-lemn' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- መምህሩ · Latin: Memihiru
UPDATE "Album" SET "titleLatin" = 'Memihiru' WHERE slug = 'bereket-tesfaye-memhru' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ምክንያቱ · Latin: Mikniatu
UPDATE "Album" SET "titleLatin" = 'Mikniatu' WHERE slug = 'biruk-gebretsadiq-mknyatu' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ሰላም · Latin: Selam
UPDATE "Album" SET "titleLatin" = 'Selam' WHERE slug = 'daniel-amdemichael-selam' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ምነው · Latin: Minew
UPDATE "Album" SET "titleLatin" = 'Minew' WHERE slug = 'endale-woldegiorgis-mnew' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Unknown → ታሪኬን የለዋወጥከዉ · Latin: Tariken Yelewawetkew
UPDATE "Album" SET title = 'ታሪኬን የለዋወጥከዉ', "titleLatin" = 'Tariken Yelewawetkew' WHERE slug = 'endelibe-desaleny-and-wondimageny-endalkachew-unknown' AND title IS NOT DISTINCT FROM 'Unknown' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- unknown album → ቅባትህ · Latin: Kibatih
UPDATE "Album" SET title = 'ቅባትህ', "titleLatin" = 'Kibatih' WHERE slug = 'elias-abte-unknown-album' AND title IS NOT DISTINCT FROM 'unknown album' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Geta Eko New → ጌታ እኮ ነው · Latin: Geta Eko New
UPDATE "Album" SET title = 'ጌታ እኮ ነው', "titleLatin" = 'Geta Eko New' WHERE slug = 'kalkidan-tilahun-geta-eko-new' AND title IS NOT DISTINCT FROM 'Geta Eko New' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Kalkidan Tilahun/Chelemayen Geta Eyabera → ጨለማዬን ጌታ እያበራ · Latin: Chelemayen Geta Eyabera
UPDATE "Album" SET title = 'ጨለማዬን ጌታ እያበራ', "titleLatin" = 'Chelemayen Geta Eyabera' WHERE slug = 'kalkidan-tilahun-kalkidan-tilahunchelemayen-geta-eyabera' AND title IS NOT DISTINCT FROM 'Kalkidan Tilahun/Chelemayen Geta Eyabera' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አመሰግናለሁ · Latin: Ameseginalehu
UPDATE "Album" SET "titleLatin" = 'Ameseginalehu' WHERE slug = 'kalkidan-tilahun-amesenyalehu' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አትለዋወጥም · Latin: Atilewawetim
UPDATE "Album" SET "titleLatin" = 'Atilewawetim' WHERE slug = 'kalkidan-tilahun-atlewawetm' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እዩልኝ · Latin: Eyulign
UPDATE "Album" SET "titleLatin" = 'Eyulign' WHERE slug = 'kalkidan-tilahun-eyulny' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ሳይከፈል ባህሩ · Latin: Sayikeffel Baheru
UPDATE "Album" SET "titleLatin" = 'Sayikeffel Baheru' WHERE slug = 'kalkidan-tilahun-saykefel-bahru' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ይታየኛል ብዙ ነገር · Latin: Yitayegnal Bezu Neger
UPDATE "Album" SET "titleLatin" = 'Yitayegnal Bezu Neger' WHERE slug = 'kalkidan-tilahun-ytayenyal-bzu-neger' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አቤቱ ጉልበቴ ሆይ እወድሃለሁ · Latin: Abetu Gulbete Hoy Ewedihalehu
UPDATE "Album" SET "titleLatin" = 'Abetu Gulbete Hoy Ewedihalehu' WHERE slug = 'kalkidan-tilahun-abetu-gulbete-hoy-ewedhalehu' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ላድንቅህ · Latin: Ladnikih
UPDATE "Album" SET "titleLatin" = 'Ladnikih' WHERE slug = 'yohannes-belay-ladnqh' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ማራናታ · Latin: Maranatha
UPDATE "Album" SET "titleLatin" = 'Maranatha' WHERE slug = 'tigist-alemu-maranata' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ምራኝ · Latin: Miragn
UPDATE "Album" SET "titleLatin" = 'Miragn' WHERE slug = 'tsion-ayele-mrany' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Tigrinya/Yonatan and Sosna/Aytmrmern → አይተመርሜርን · Latin: Aytmermern
UPDATE "Album" SET title = 'አይተመርሜርን', "titleLatin" = 'Aytmermern' WHERE slug = 'yonatan-and-sosna-tigrinyayonatan-and-sosnaaytmrmern' AND title IS NOT DISTINCT FROM 'Tigrinya/Yonatan and Sosna/Aytmrmern' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Tigrinya/Yonatan and Sosna/Nqalka Tegihkalu → ንቃልካ ተጊህካሉ · Latin: Nqalka Tegihkalu
UPDATE "Album" SET title = 'ንቃልካ ተጊህካሉ', "titleLatin" = 'Nqalka Tegihkalu' WHERE slug = 'yonatan-and-sosna-tigrinyayonatan-and-sosnanqalka-tegihkalu' AND title IS NOT DISTINCT FROM 'Tigrinya/Yonatan and Sosna/Nqalka Tegihkalu' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Tigrinya/Yonatan and Sosna/Aserarehakha feluy → አሴራረሃኻ ፍሉይ · Latin: Aserarehakha feluy
UPDATE "Album" SET title = 'አሴራረሃኻ ፍሉይ', "titleLatin" = 'Aserarehakha feluy' WHERE slug = 'yonatan-and-sosna-tigrinyayonatan-and-sosnaaserarehakha-feluy' AND title IS NOT DISTINCT FROM 'Tigrinya/Yonatan and Sosna/Aserarehakha feluy' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Yohannes Girma/Talking Songs → ቶኪንግ ሶንግ · Latin: Talking Songs
UPDATE "Album" SET title = 'ቶኪንግ ሶንግ', "titleLatin" = 'Talking Songs' WHERE slug = 'yohannes-girma-yohannes-girmatalking-songs' AND title IS NOT DISTINCT FROM 'Yohannes Girma/Talking Songs' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ህልሜ · Latin: Hilme
UPDATE "Album" SET "titleLatin" = 'Hilme' WHERE slug = 'mamay-worku-hlme' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ልዘምር · Latin: Lizemir
UPDATE "Album" SET "titleLatin" = 'Lizemir' WHERE slug = 'daniel-amdemichael-lzemr' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- መሥዋዕት · Latin: Meswaet
UPDATE "Album" SET "titleLatin" = 'Meswaet' WHERE slug = 'hana-tekle-meswaet' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- መጀመሪያ · Latin: Mejemeria
UPDATE "Album" SET "titleLatin" = 'Mejemeria' WHERE slug = 'tekeste-getnet-mejemeriya' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Kalkidan Tilahun/Amelkehalew Betam → አመልክሃልሁ በጣም · Latin: Amelkehalew Betam
UPDATE "Album" SET title = 'አመልክሃልሁ በጣም', "titleLatin" = 'Amelkehalew Betam' WHERE slug = 'kalkidan-tilahun-kalkidan-tilahunamelkehalew-betam' AND title IS NOT DISTINCT FROM 'Kalkidan Tilahun/Amelkehalew Betam' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- በየት ሃገር ነው እግዚአብሔር · Latin: Beyet Hager New Egziabher
UPDATE "Album" SET "titleLatin" = 'Beyet Hager New Egziabher' WHERE slug = 'kalkidan-tilahun-beyet-hager-new-egziabher' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Ahava Gospo Singers: Singles → ነጠላ መዝሙሮች
UPDATE "Album" SET title = 'ነጠላ መዝሙሮች', "titleLatin" = 'Singles' WHERE slug = 'ahava-gospo-singers-singles' AND title IS NOT DISTINCT FROM 'Singles' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Ayda Abraham: Ayda Abraham/Singles → ነጠላ መዝሙሮች
UPDATE "Album" SET title = 'ነጠላ መዝሙሮች', "titleLatin" = 'Singles' WHERE slug = 'ayda-abraham-ayda-abrahamsingles' AND title IS NOT DISTINCT FROM 'Ayda Abraham/Singles' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Biniyam Mekonnen: ነጠላ → ነጠላ መዝሙሮች
UPDATE "Album" SET title = 'ነጠላ መዝሙሮች', "titleLatin" = 'Singles' WHERE slug = 'biniyam-mekonnen-netela' AND title IS NOT DISTINCT FROM 'ነጠላ' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Daniel Tilahun: ነጠላ → ነጠላ መዝሙሮች
UPDATE "Album" SET title = 'ነጠላ መዝሙሮች', "titleLatin" = 'Singles' WHERE slug = 'daniel-tilahun-netela' AND title IS NOT DISTINCT FROM 'ነጠላ' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Dawit Getachew: ነጠላ → ነጠላ መዝሙሮች
UPDATE "Album" SET title = 'ነጠላ መዝሙሮች', "titleLatin" = 'Singles' WHERE slug = 'dawit-getachew-netela' AND title IS NOT DISTINCT FROM 'ነጠላ' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Happy Tesgaye: Happy Tesgaye/Single → ነጠላ መዝሙሮች
UPDATE "Album" SET title = 'ነጠላ መዝሙሮች', "titleLatin" = 'Singles' WHERE slug = 'happy-tesgaye-happy-tesgayesingle' AND title IS NOT DISTINCT FROM 'Happy Tesgaye/Single' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Tekeste Getnet: Tekeste Getnet/Singles → ነጠላ መዝሙሮች
UPDATE "Album" SET title = 'ነጠላ መዝሙሮች', "titleLatin" = 'Singles' WHERE slug = 'tekeste-getnet-tekeste-getnetsingles' AND title IS NOT DISTINCT FROM 'Tekeste Getnet/Singles' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Tesfaye Gabisso: Tesfaye Gabisso/Singles → ነጠላ መዝሙሮች
UPDATE "Album" SET title = 'ነጠላ መዝሙሮች', "titleLatin" = 'Singles' WHERE slug = 'tesfaye-gabisso-tesfaye-gabissosingles' AND title IS NOT DISTINCT FROM 'Tesfaye Gabisso/Singles' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Yosef Kassa: Single Mezmurs → ነጠላ መዝሙሮች
UPDATE "Album" SET title = 'ነጠላ መዝሙሮች', "titleLatin" = 'Singles' WHERE slug = 'yosef-kassa-single-mezmurs' AND title IS NOT DISTINCT FROM 'Single Mezmurs' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Abenezer Tagesse: ነጠላ መዝሙሮች · Latin: Singles
UPDATE "Album" SET "titleLatin" = 'Singles' WHERE slug = 'abenezer-tagesse-netela-mezmuroch' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Collections: ነጠላ መዝሙሮች · Latin: Singles
UPDATE "Album" SET "titleLatin" = 'Singles' WHERE slug = 'collections-netela-mezmuroch' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Dawit Getachew: ነጠላ መዝሙሮች · Latin: Singles
UPDATE "Album" SET "titleLatin" = 'Singles' WHERE slug = 'dawit-getachew-netela-mezmuroch' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Kidist Kassa: ነጠላ መዝሙሮች · Latin: Singles
UPDATE "Album" SET "titleLatin" = 'Singles' WHERE slug = 'kidist-kassa-netela-mezmuroch' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Sofia Shibabaw: ነጠላ መዝሙሮች · Latin: Singles
UPDATE "Album" SET "titleLatin" = 'Singles' WHERE slug = 'sofia-shibabaw-netela-mezmuroch' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Yohannes Belay: ነጠላ መዝሙሮች · Latin: Singles
UPDATE "Album" SET "titleLatin" = 'Singles' WHERE slug = 'yohannes-belay-netela-mezmuroch' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Bejemer Ayqerm → በጅምር አይቀርም · Latin: Bejemer Ayqerm
UPDATE "Album" SET title = 'በጅምር አይቀርም', "titleLatin" = 'Bejemer Ayqerm' WHERE slug = 'asfaw-melese-bejemer-ayqerm' AND title IS NOT DISTINCT FROM 'Bejemer Ayqerm' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Bereket Lemma: Yaboken Seshager → ያቦቅን ስሻገር · Latin: Yaboken Seshager
UPDATE "Album" SET title = 'ያቦቅን ስሻገር', "titleLatin" = 'Yaboken Seshager' WHERE slug = 'bereket-lemma-yaboken-seshager' AND title IS NOT DISTINCT FROM 'Yaboken Seshager' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Bethlehem Wolde: Eregnaye → እረኛዬ · Latin: Eregnaye
UPDATE "Album" SET title = 'እረኛዬ', "titleLatin" = 'Eregnaye' WHERE slug = 'bethlehem-wolde-erenyaye' AND title IS NOT DISTINCT FROM 'Eregnaye' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Binyam Wale: Yaye Yinager → ያየ ይናገር · Latin: Yaye Yinager
UPDATE "Album" SET title = 'ያየ ይናገር', "titleLatin" = 'Yaye Yinager' WHERE slug = 'binyam-wale-yaye-yinager' AND title IS NOT DISTINCT FROM 'Yaye Yinager' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Ebba daniel: Ebba daniel/Ye Hagere Lij → የሃገሬ ልጅ · Latin: Ye Hagere Lij
UPDATE "Album" SET title = 'የሃገሬ ልጅ', "titleLatin" = 'Ye Hagere Lij' WHERE slug = 'ebba-daniel-ebba-danielye-hagere-lij' AND title IS NOT DISTINCT FROM 'Ebba daniel/Ye Hagere Lij' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Eyerusalem Negiya/Yetsegawin Qurbet → Yetsegawin Qurbet
UPDATE "Album" SET title = 'Yetsegawin Qurbet', "titleLatin" = 'Yetsegawin Qurbet' WHERE slug = 'eyerusalem-negiya-eyerusalem-negiyayetsegawin-qurbet' AND title IS NOT DISTINCT FROM 'Eyerusalem Negiya/Yetsegawin Qurbet' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Geja KHC Kale Hiwot CHurch Choir/Egziabher zenbel sil → Egziabher zenbel sil
UPDATE "Album" SET title = 'Egziabher zenbel sil', "titleLatin" = 'Egziabher zenbel sil' WHERE slug = 'geja-khc-kale-hiwot-church-choir-geja-khc-kale-hiwot-church-choiregziabher-zenbel-sil' AND title IS NOT DISTINCT FROM 'Geja KHC Kale Hiwot CHurch Choir/Egziabher zenbel sil' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Hamlet Beljun: Yelehubetm → የለሁበትም · Latin: Yelehubetm
UPDATE "Album" SET title = 'የለሁበትም', "titleLatin" = 'Yelehubetm' WHERE slug = 'hamlet-beljun-yelehubetm' AND title IS NOT DISTINCT FROM 'Yelehubetm' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Harar Amanuel Menfesawi Maheber/Egziabher Beqi Neh → እግዚአብሔር በቂ ነህ · Latin: Egziabher Beqi Neh
UPDATE "Album" SET title = 'እግዚአብሔር በቂ ነህ', "titleLatin" = 'Egziabher Beqi Neh' WHERE slug = 'harar-amanuel-menfesawi-maheber-harar-amanuel-menfesawi-maheberegziabher-beqi-neh' AND title IS NOT DISTINCT FROM 'Harar Amanuel Menfesawi Maheber/Egziabher Beqi Neh' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Hillina Kassahun/Linurilih → Linurilih
UPDATE "Album" SET title = 'Linurilih', "titleLatin" = 'Linurilih' WHERE slug = 'hillina-kassahun-hillina-kassahunlinurilih' AND title IS NOT DISTINCT FROM 'Hillina Kassahun/Linurilih' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Israel Fikadu: Israel Fikadu/Endegena → እንደገና · Latin: Endegena
UPDATE "Album" SET title = 'እንደገና', "titleLatin" = 'Endegena' WHERE slug = 'israel-fikadu-israel-fikaduendegena' AND title IS NOT DISTINCT FROM 'Israel Fikadu/Endegena' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Kefa Mideksa/Harka Waaqaa → Harka Waaqaa
UPDATE "Album" SET title = 'Harka Waaqaa', "titleLatin" = 'Harka Waaqaa' WHERE slug = 'kefa-mideksa-kefa-mideksaharka-waaqaa' AND title IS NOT DISTINCT FROM 'Kefa Mideksa/Harka Waaqaa' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Yohannes Girma: Ereñayie → እረኛዬ · Latin: Ereñayie
UPDATE "Album" SET title = 'እረኛዬ', "titleLatin" = 'Ereñayie' WHERE slug = 'yohannes-girma-ereayie' AND title IS NOT DISTINCT FROM 'Ereñayie' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Lemlem Nigatu: Lemlem Nigatu/Lemiteruh Qerb → ለሚጠሩህ ቅርብ · Latin: Lemiteruh Qerb
UPDATE "Album" SET title = 'ለሚጠሩህ ቅርብ', "titleLatin" = 'Lemiteruh Qerb' WHERE slug = 'lemlem-nigatu-lemlem-nigatulemiteruh-qerb' AND title IS NOT DISTINCT FROM 'Lemlem Nigatu/Lemiteruh Qerb' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Mesfin Gutu: Mesfin Gutu/Selam New → ሰላም ነው · Latin: Selam New
UPDATE "Album" SET title = 'ሰላም ነው', "titleLatin" = 'Selam New' WHERE slug = 'mesfin-gutu-mesfin-gutuselam-new' AND title IS NOT DISTINCT FROM 'Mesfin Gutu/Selam New' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Mesfin Mamo: Mesfin Mamo/Shilimateh Neh → ሽልማቴ ነህ · Latin: Shilimateh Neh
UPDATE "Album" SET title = 'ሽልማቴ ነህ', "titleLatin" = 'Shilimateh Neh' WHERE slug = 'mesfin-mamo-mesfin-mamoshilimateh-neh' AND title IS NOT DISTINCT FROM 'Mesfin Mamo/Shilimateh Neh' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Meskerem Getu/Mengesteh Temta → Mengesteh Temta
UPDATE "Album" SET title = 'Mengesteh Temta', "titleLatin" = 'Mengesteh Temta' WHERE slug = 'meskerem-getu-meskerem-getumengesteh-temta' AND title IS NOT DISTINCT FROM 'Meskerem Getu/Mengesteh Temta' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Phawulos Tegeny/Galagalcheera → Galagalcheera
UPDATE "Album" SET title = 'Galagalcheera', "titleLatin" = 'Galagalcheera' WHERE slug = 'phawulos-tegeny-phawulos-tegenygalagalcheera' AND title IS NOT DISTINCT FROM 'Phawulos Tegeny/Galagalcheera' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Samuel Borsamo: Samuel Borsamo/Egziabher Hoy Endet Dink Neh → እግዚአብሔር ሆይ እንዴት ድንቅ ነህ · Latin: Egziabher Hoy Endet Dink Neh
UPDATE "Album" SET title = 'እግዚአብሔር ሆይ እንዴት ድንቅ ነህ', "titleLatin" = 'Egziabher Hoy Endet Dink Neh' WHERE slug = 'samuel-borsamo-samuel-borsamoegziabher-hoy-endet-dink-neh' AND title IS NOT DISTINCT FROM 'Samuel Borsamo/Egziabher Hoy Endet Dink Neh' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Samuel Negussie: Eyesus Wana → እየሱስ ዋናዬ ነህ · Latin: Eyesus Wana
UPDATE "Album" SET title = 'እየሱስ ዋናዬ ነህ', "titleLatin" = 'Eyesus Wana' WHERE slug = 'samuel-negussie-eyesus-wana' AND title IS NOT DISTINCT FROM 'Eyesus Wana' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Samuel Tesfamichael/Melhike → Melhike
UPDATE "Album" SET title = 'Melhike', "titleLatin" = 'Melhike' WHERE slug = 'samuel-tesfamichael-samuel-tesfamichaelmelhike' AND title IS NOT DISTINCT FROM 'Samuel Tesfamichael/Melhike' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Sofia Shibabaw/Amelake Kiberilign → አምላኬ ክበርልኝ · Latin: Amelake Kiberilign
UPDATE "Album" SET title = 'አምላኬ ክበርልኝ', "titleLatin" = 'Amelake Kiberilign' WHERE slug = 'sofia-shibabaw-sofia-shibabawamelake-kiberiliny' AND title IS NOT DISTINCT FROM 'Sofia Shibabaw/Amelake Kiberilign' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Sofia Shibabaw: Sofia Shibabaw/Sema Belew → ስማ በለው · Latin: Sema Belew
UPDATE "Album" SET title = 'ስማ በለው', "titleLatin" = 'Sema Belew' WHERE slug = 'sofia-shibabaw-sofia-shibabawsema-belew' AND title IS NOT DISTINCT FROM 'Sofia Shibabaw/Sema Belew' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Tagay Woldemariam/Bezu Zemen Yeteshekemegn → Bezu Zemen Yeteshekemegn
UPDATE "Album" SET title = 'Bezu Zemen Yeteshekemegn', "titleLatin" = 'Bezu Zemen Yeteshekemegn' WHERE slug = 'tagay-woldemariam-tagay-woldemariambezu-zemen-yeteshekemeny' AND title IS NOT DISTINCT FROM 'Tagay Woldemariam/Bezu Zemen Yeteshekemegn' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Tefera Negash: Tefera Negash/Alemelesem → አልመለስም · Latin: Alemelesem
UPDATE "Album" SET title = 'አልመለስም', "titleLatin" = 'Alemelesem' WHERE slug = 'tefera-negash-tefera-negashalemelesem' AND title IS NOT DISTINCT FROM 'Tefera Negash/Alemelesem' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Temesgen Elias: Temesgen Elias/Bel Ifer Telate → በል እፈር ጠላቴ · Latin: Bel Ifer Telate
UPDATE "Album" SET title = 'በል እፈር ጠላቴ', "titleLatin" = 'Bel Ifer Telate' WHERE slug = 'temesgen-elias-temesgen-eliasbel-ifer-telate' AND title IS NOT DISTINCT FROM 'Temesgen Elias/Bel Ifer Telate' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Yonatan and Sosna: Tigrinya/Yonatan and Sosna/Aserarhaka Fluy → ኣሰራርሓኻ ፍሉይ · Latin: Aserarhaka Fluy
UPDATE "Album" SET title = 'ኣሰራርሓኻ ፍሉይ', "titleLatin" = 'Aserarhaka Fluy' WHERE slug = 'yonatan-and-sosna-tigrinyayonatan-and-sosnaaserarhaka-fluy' AND title IS NOT DISTINCT FROM 'Tigrinya/Yonatan and Sosna/Aserarhaka Fluy' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Tigrinya/Yonatan and Sosna/Asgeramuni → Asgeramuni
UPDATE "Album" SET title = 'Asgeramuni', "titleLatin" = 'Asgeramuni' WHERE slug = 'yonatan-and-sosna-tigrinyayonatan-and-sosnaasgeramuni' AND title IS NOT DISTINCT FROM 'Tigrinya/Yonatan and Sosna/Asgeramuni' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Yohannes Girma/እረኛዬ → እረኛዬ
UPDATE "Album" SET title = 'እረኛዬ', "titleLatin" = NULL WHERE slug = 'yohannes-girma-yohannes-girmaerenyaye' AND title IS NOT DISTINCT FROM 'Yohannes Girma/እረኛዬ' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Tensefsife → ተንሰፍስፌ · Latin: Tensefsife
UPDATE "Album" SET title = 'ተንሰፍስፌ', "titleLatin" = 'Tensefsife' WHERE slug = 'yosef-aschalew-tensefsife' AND title IS NOT DISTINCT FROM 'Tensefsife' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ምን ይላል/ምን ይላል → ምን ይላል
UPDATE "Album" SET title = 'ምን ይላል', "titleLatin" = NULL WHERE slug = 'mn-ylal-mn-ylalmn-ylal' AND title IS NOT DISTINCT FROM 'ምን ይላል/ምን ይላል' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ኢየሱስ አለ · Latin: Eyesus Ale
UPDATE "Album" SET "titleLatin" = 'Eyesus Ale' WHERE slug = 'abenezer-tagesse-iyesus-ale' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ዘመናት አይለውጡህም · Latin: Zemenat Aylewetuhem
UPDATE "Album" SET "titleLatin" = 'Zemenat Aylewetuhem' WHERE slug = 'abraham-and-eyasu-teklemariam-zemenat-aylewtuhm' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ታማኝ ነው እግዚአብሔር · Latin: Tamagn New Egziabhier
UPDATE "Album" SET "titleLatin" = 'Tamagn New Egziabhier' WHERE slug = 'addis-ababa-amanuel-hebret-tamany-new-egziabher' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ጆሮዬን ልብሳ · Latin: Joreyen Libesa
UPDATE "Album" SET "titleLatin" = 'Joreyen Libesa' WHERE slug = 'addisalem-assefa-joroyen-lbsa' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ራስህን አኗሪ · Latin: Rashn Anuari
UPDATE "Album" SET "titleLatin" = 'Rashn Anuari' WHERE slug = 'addisalem-assefa-rashn-anweri' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ያመለጠ እኔ ነኝ · Latin: Yamelete Enie Negn
UPDATE "Album" SET "titleLatin" = 'Yamelete Enie Negn' WHERE slug = 'addisalem-assefa-yamelete-ene-neny' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አንዴ ቆርጠናል · Latin: Andie Qortenal
UPDATE "Album" SET "titleLatin" = 'Andie Qortenal' WHERE slug = 'addisu-worku-ande-qortenal' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ጨለማዬ በራ · Latin: Chelemayie Bera
UPDATE "Album" SET "titleLatin" = 'Chelemayie Bera' WHERE slug = 'agenyehu-yideg-chelemaye-bera' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እጣዬ · Latin: Etaye
UPDATE "Album" SET "titleLatin" = 'Etaye' WHERE slug = 'agenyehu-yideg-etaye' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ሃሌሉያ ታላቅ ነህ · Latin: Hallelujah Talaq Neh
UPDATE "Album" SET "titleLatin" = 'Hallelujah Talaq Neh' WHERE slug = 'agenyehu-yideg-haleluya-talaq-neh' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አስይዘኝ መስቀሉን · Latin: Asyizegn Meskelun
UPDATE "Album" SET "titleLatin" = 'Asyizegn Meskelun' WHERE slug = 'alula-getahun-asyzeny-mesqelun' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ሕይወትህ ሕይወቴ · Latin: Hiwoteh Hiwotie
UPDATE "Album" SET "titleLatin" = 'Hiwoteh Hiwotie' WHERE slug = 'asrat-mulachew-hyweth-hywete' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እኔ አልወርድም · Latin: Enie Alwerdem
UPDATE "Album" SET "titleLatin" = 'Enie Alwerdem' WHERE slug = 'aster-moges-ene-alwerdm' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አንተው ትሻለኛለህ · Latin: Antew Teshalegnaleh
UPDATE "Album" SET "titleLatin" = 'Antew Teshalegnaleh' WHERE slug = 'aster-yosef-antew-tshalenyaleh' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ሌሊቱ ነጋ · Latin: Lelitu Nega
UPDATE "Album" SET "titleLatin" = 'Lelitu Nega' WHERE slug = 'awtaru-kebede-lelitu-nega' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ተነስቷል · Latin: Tenestual
UPDATE "Album" SET "titleLatin" = 'Tenestual' WHERE slug = 'awtaru-kebede-tenestwel' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ወደፊት · Latin: Wedefit
UPDATE "Album" SET "titleLatin" = 'Wedefit' WHERE slug = 'awtaru-kebede-wedefit' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ይቅርታ · Latin: Yeqerta
UPDATE "Album" SET "titleLatin" = 'Yeqerta' WHERE slug = 'awtaru-kebede-yqrta' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ስላንተ · Latin: Selante
UPDATE "Album" SET "titleLatin" = 'Selante' WHERE slug = 'ayda-abraham-slante' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- የነፍሴ ሐሴት · Latin: Yenefse Hasset (feat. Kemi
UPDATE "Album" SET "titleLatin" = 'Yenefse Hasset (feat. Kemi' WHERE slug = 'ayda-abraham-yenefse-heset' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አሸናፊ ነኝ · Latin: Ashenafi Negn
UPDATE "Album" SET "titleLatin" = 'Ashenafi Negn' WHERE slug = 'azeb-hailu-ashenafi-neny' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እንታረቅ · Latin: Enetareq
UPDATE "Album" SET "titleLatin" = 'Enetareq' WHERE slug = 'azeb-hailu-entareq' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ሕያው አምላክ ነህ · Latin: Hiyaw Amlak Neh
UPDATE "Album" SET "titleLatin" = 'Hiyaw Amlak Neh' WHERE slug = 'azeb-hailu-hyaw-amlak-neh' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ይችላል · Latin: Yechelal
UPDATE "Album" SET "titleLatin" = 'Yechelal' WHERE slug = 'azeb-hailu-ychlal' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- የነፍስ አባቴ · Latin: Yenefs Abatie
UPDATE "Album" SET "titleLatin" = 'Yenefs Abatie' WHERE slug = 'azeb-melesse-yenefs-abate' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ወዶ ዘማች · Latin: Wedo Zemach
UPDATE "Album" SET "titleLatin" = 'Wedo Zemach' WHERE slug = 'bereket-alemu-wedo-zemach' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- የጌቴሴማኒ · Latin: Yegietiesiemani
UPDATE "Album" SET "titleLatin" = 'Yegietiesiemani' WHERE slug = 'bereket-dejene-yegetesemani' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ሞት መሻገሪያዬ · Latin: Mot Meshageriyayie
UPDATE "Album" SET "titleLatin" = 'Mot Meshageriyayie' WHERE slug = 'bereket-fekadu-mot-meshageriyaye' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ሊቀ ካህኔ · Latin: Liqe Kahenie
UPDATE "Album" SET "titleLatin" = 'Liqe Kahenie' WHERE slug = 'bereket-tesfaye-liqe-kahne' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ታይልኝ · Latin: Tayelegn
UPDATE "Album" SET "titleLatin" = 'Tayelegn' WHERE slug = 'bereket-tesfaye-taylny' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- መሪዬ ነህ · Latin: Meriyie Neh
UPDATE "Album" SET "titleLatin" = 'Meriyie Neh' WHERE slug = 'bethlehem-bogale-meriye-neh' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ይግባኝ · Latin: Yegbagn
UPDATE "Album" SET "titleLatin" = 'Yegbagn' WHERE slug = 'bethlehem-tamerat-ygbany' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አቤት አምላኬ · Latin: Abiet Amlakie
UPDATE "Album" SET "titleLatin" = 'Abiet Amlakie' WHERE slug = 'bethlehem-tezera-abet-amlake' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ዕድሜዬ በቤትህ ይለቅ · Latin: Edmieyie Bebieteh Yileq
UPDATE "Album" SET "titleLatin" = 'Edmieyie Bebieteh Yileq' WHERE slug = 'bethlehem-tezera-edmeye-bebeth-yleq' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ተፈፀመ · Latin: Tefetseme
UPDATE "Album" SET "titleLatin" = 'Tefetseme' WHERE slug = 'bethlehem-tezera-tefetseme' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- የሕይወቴ ባለቤት · Latin: Yehiwotie Balebiet
UPDATE "Album" SET "titleLatin" = 'Yehiwotie Balebiet' WHERE slug = 'bethlehem-tezera-yehywete-balebet' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- የሕይወቴ መስራች · Latin: Yehiwote Mesrach
UPDATE "Album" SET "titleLatin" = 'Yehiwote Mesrach' WHERE slug = 'beza-samuel-yehywete-mesrach' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ሞትን የረታ ጌታ · Latin: Moten Yereta Gieta
UPDATE "Album" SET "titleLatin" = 'Moten Yereta Gieta' WHERE slug = 'caleb-tesfaye-motn-yereta-geta' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ተገልብጧል ታሪክ · Latin: Tegelbetual Tarik
UPDATE "Album" SET "titleLatin" = 'Tegelbetual Tarik' WHERE slug = 'caleb-tesfaye-tegelbtwel-tarik' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ጌታ አለ ከጐኔ · Latin: Gieta Ale Kegonie
UPDATE "Album" SET "titleLatin" = 'Gieta Ale Kegonie' WHERE slug = 'dagmawi-tilahun-geta-ale-kegwene' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ጌታ እርሱ ብቻ ነው · Latin: Gieta Esu Becha New
UPDATE "Album" SET "titleLatin" = 'Gieta Esu Becha New' WHERE slug = 'dagmawi-tilahun-geta-ersu-bcha-new' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ሌላ ሌላ ሌላ · Latin: Liela Liela Liela
UPDATE "Album" SET "titleLatin" = 'Liela Liela Liela' WHERE slug = 'dagmawi-tilahun-lela-lela-lela' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እኔም ወግ አየሁ እንደ ሰው · Latin: Eniem Weg Ayehu Endesew
UPDATE "Album" SET "titleLatin" = 'Eniem Weg Ayehu Endesew' WHERE slug = 'danye-adane-enem-weg-ayehu-ende-sew' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አንበሳ · Latin: Anbesa
UPDATE "Album" SET "titleLatin" = 'Anbesa' WHERE slug = 'daniel-amdemichael-anbesa' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ይሆናል · Latin: Yehonal
UPDATE "Album" SET "titleLatin" = 'Yehonal' WHERE slug = 'daniel-amdemichael-yhonal' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- የሰው እጅ የሌለበት · Latin: Yesew Ej Yelielebet
UPDATE "Album" SET "titleLatin" = 'Yesew Ej Yelielebet' WHERE slug = 'daniel-amdemichael-yesew-ej-yelelebet' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እጠብቅሃለሁ · Latin: Etebeqehalehu
UPDATE "Album" SET "titleLatin" = 'Etebeqehalehu' WHERE slug = 'dawit-getachew-etebqhalehu' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ተባረረ · Latin: Tebarere
UPDATE "Album" SET "titleLatin" = 'Tebarere' WHERE slug = 'dawit-molaleny-tebarere' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- መዝሙር ፺ ፩ · Latin: Mezmur 91
UPDATE "Album" SET "titleLatin" = 'Mezmur 91' WHERE slug = 'dawit-wolde-mezmur' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ዝም አልልም · Latin: Zem Alelem
UPDATE "Album" SET "titleLatin" = 'Zem Alelem' WHERE slug = 'dereje-kebede-zm-allm' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አንተ ገናና · Latin: Ante Genana
UPDATE "Album" SET "titleLatin" = 'Ante Genana' WHERE slug = 'edom-leulseged-ante-genana' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- የሚጤስ ጧፌን አላጠፋም · Latin: Yemitesewen Tuafien Alatefam
UPDATE "Album" SET "titleLatin" = 'Yemitesewen Tuafien Alatefam' WHERE slug = 'elias-abte-yemites-twefen-alatefam' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ሕያው ምንጭ · Latin: Heyaw Mench
UPDATE "Album" SET "titleLatin" = 'Heyaw Mench' WHERE slug = 'endale-woldegiorgis-hyaw-mnch' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ይቤዠኛል · Latin: Yebezegnal
UPDATE "Album" SET "titleLatin" = 'Yebezegnal' WHERE slug = 'endale-woldegiorgis-ybezhenyal' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- የወንጌል አርበኛ · Latin: Yewengiel Arbegna
UPDATE "Album" SET "titleLatin" = 'Yewengiel Arbegna' WHERE slug = 'endale-woldegiorgis-yewengel-arbenya' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ዘላለማዊ · Latin: Zelalemawi
UPDATE "Album" SET "titleLatin" = 'Zelalemawi' WHERE slug = 'endale-woldegiorgis-zelalemawi' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እግዚአብሔር ትልቅ ነው · Latin: Egziabhier Teleq New
UPDATE "Album" SET "titleLatin" = 'Egziabhier Teleq New' WHERE slug = 'endalkachew-hawaz-egziabher-tlq-new' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ክብርህን አሳየኝ · Latin: Kebrehen Asayegn
UPDATE "Album" SET "titleLatin" = 'Kebrehen Asayegn' WHERE slug = 'endalkachew-hawaz-kbrhn-asayeny' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ፩ መንገድ · Latin: 1 Menged
UPDATE "Album" SET "titleLatin" = '1 Menged' WHERE slug = 'endashaw-tariku-menged' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ወደ መቅደሱ ስገባ · Latin: Wede Mekdesu Segeba
UPDATE "Album" SET "titleLatin" = 'Wede Mekdesu Segeba' WHERE slug = 'endrias-hawaz-wede-meqdesu-sgeba' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- የነፍሴ ማምለጫ · Latin: Yenefsie Mamlecha
UPDATE "Album" SET "titleLatin" = 'Yenefsie Mamlecha' WHERE slug = 'ephrem-alemu-yenefse-mamlecha' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ዝናዬ · Latin: zenayie
UPDATE "Album" SET "titleLatin" = 'zenayie' WHERE slug = 'ephrem-alemu-znaye' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አላይም የኋላ · Latin: Alayem Yehuala
UPDATE "Album" SET "titleLatin" = 'Alayem Yehuala' WHERE slug = 'ephrem-danye-alaym-yehwala' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- በፈቃዴ ላምልክህ · Latin: Befeqadie Lamlekeh
UPDATE "Album" SET "titleLatin" = 'Befeqadie Lamlekeh' WHERE slug = 'evangelical-christ-church-in-munich-choir-befeqade-lamlkh' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ቀን ሳለ · Latin: Qen Sale
UPDATE "Album" SET "titleLatin" = 'Qen Sale' WHERE slug = 'eyerusalem-negiya-qen-sale' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- በምህረትህ ተከልዬ · Latin: Bemehereteh Tekeleyie
UPDATE "Album" SET "titleLatin" = 'Bemehereteh Tekeleyie' WHERE slug = 'feven-berhanu-bemhreth-tekelye' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እሙን ዩ · Latin: Emun Yu
UPDATE "Album" SET "titleLatin" = 'Emun Yu' WHERE slug = 'filmon-yohannes-emun-yu' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ባርኮቴን ልቁጠረው · Latin: Barkotien Lequterew
UPDATE "Album" SET "titleLatin" = 'Barkotien Lequterew' WHERE slug = 'getayawkal-and-birucktawit-barkoten-lquterew' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ምድር አለፈላት · Latin: Meder Alefelat
UPDATE "Album" SET "titleLatin" = 'Meder Alefelat' WHERE slug = 'getayawkal-and-birucktawit-mdr-alefelat' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ከልቤ የፈለቀ · Latin: Kelebie Yefeleqe
UPDATE "Album" SET "titleLatin" = 'Kelebie Yefeleqe' WHERE slug = 'girum-tadesse-kelbe-yefeleqe' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ሰላም አለ በኢየሱስ · Latin: Selam Ale Beyesus
UPDATE "Album" SET "titleLatin" = 'Selam Ale Beyesus' WHERE slug = 'gulelie-bethel-church-choir-selam-ale-beiyesus' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አጠገቤ ሆኗል · Latin: Ategebie Honual
UPDATE "Album" SET "titleLatin" = 'Ategebie Honual' WHERE slug = 'habtamu-kumela-ategebe-honwel' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አየሁ · Latin: Ayehu
UPDATE "Album" SET "titleLatin" = 'Ayehu' WHERE slug = 'haileyesuse-taddesse-ayehu' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እለምንሃለሁ · Latin: Eleminihalehu
UPDATE "Album" SET "titleLatin" = 'Eleminihalehu' WHERE slug = 'hamlet-beljun-elemnhalehu' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አግዘኝ · Latin: Agezegn
UPDATE "Album" SET "titleLatin" = 'Agezegn' WHERE slug = 'hana-tekle-agzeny' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- የዘለዓለም ፈጣሪ · Latin: Yezelalem Fetari
UPDATE "Album" SET "titleLatin" = 'Yezelalem Fetari' WHERE slug = 'hana-tekle-yezelealem-fetari' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ንጉሥ ለወደደው · Latin: Negus Lewededew
UPDATE "Album" SET "titleLatin" = 'Negus Lewededew' WHERE slug = 'hannah-alayou-ngus-lewededew' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እግዚኣብሔር ተዋጊ ነው · Latin: Egziabhier Tewagi New
UPDATE "Album" SET "titleLatin" = 'Egziabhier Tewagi New' WHERE slug = 'harar-amanuel-menfesawi-maheber-egziabher-tewagi-new' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እግዚአብሔር ትልቅ · Latin: Egziabhier Teleq
UPDATE "Album" SET "titleLatin" = 'Egziabhier Teleq' WHERE slug = 'hillina-kassahun-egziabher-tlq' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እንውጣ ለወንጌል · Latin: Enwuta Lewongel
UPDATE "Album" SET "titleLatin" = 'Enwuta Lewongel' WHERE slug = 'hosana-kale-hiwot-c-choir-enwta-lewengel' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እንዲህም አለ · Latin: Endihem Ale
UPDATE "Album" SET "titleLatin" = 'Endihem Ale' WHERE slug = 'kaleab-tsegaye-endihm-ale' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ለእግዚአብሔር ቀላል ነው · Latin: LeEgziabhier Qelal New
UPDATE "Album" SET "titleLatin" = 'LeEgziabhier Qelal New' WHERE slug = 'kalkidan-tilahun-leegziabher-qelal-new' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አቀላልቷል ሰማዩ · Latin: Aqelaltual Semayu
UPDATE "Album" SET "titleLatin" = 'Aqelaltual Semayu' WHERE slug = 'kasahun-lema-aqelaltwel-semayu' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ተውድጃለሁ · Latin: Tewedejalehu
UPDATE "Album" SET "titleLatin" = 'Tewedejalehu' WHERE slug = 'kidist-kassa-tewdjalehu' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- የናርዶስ ሽቶዬ · Latin: Yenardos Shetoyie
UPDATE "Album" SET "titleLatin" = 'Yenardos Shetoyie' WHERE slug = 'lealem-tilahun-yenardos-shtoye' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- የሕይወት ቃል አለህ · Latin: Yehiwot Qal Aleh
UPDATE "Album" SET "titleLatin" = 'Yehiwot Qal Aleh' WHERE slug = 'legesse-taddese-yehywet-qal-aleh' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- የእኔ ተራ ነው · Latin: Yenie Tera New
UPDATE "Album" SET "titleLatin" = 'Yenie Tera New' WHERE slug = 'lidiya-tesfaye-yeene-tera-new' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ለየት ያለ ነው · Latin: Leyet Yale New
UPDATE "Album" SET "titleLatin" = 'Leyet Yale New' WHERE slug = 'meheret-etefa-leyet-yale-new' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ነፍሴ ወደሱ አደላ · Latin: Nefsie Wedesu Adela
UPDATE "Album" SET "titleLatin" = 'Nefsie Wedesu Adela' WHERE slug = 'meheret-etefa-nefse-wedesu-adela' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ዘመን መጣልኝ · Latin: Zemen Metalegn
UPDATE "Album" SET "titleLatin" = 'Zemen Metalegn' WHERE slug = 'mekashaw-kassa-and-tsebaot-engeda-zemen-metalny' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አየዋለሁ መስቀሉን · Latin: Ayewalehu Mesqelun
UPDATE "Album" SET "titleLatin" = 'Ayewalehu Mesqelun' WHERE slug = 'mekrez-youth-ministry-ayewalehu-mesqelun' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- የምስራቹ ቃል · Latin: Yemeserachu Qal
UPDATE "Album" SET "titleLatin" = 'Yemeserachu Qal' WHERE slug = 'mekrez-youth-ministry-yemsrachu-qal' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- የአዲስ ኪዳን በግ · Latin: Yeadis Kidan Beg
UPDATE "Album" SET "titleLatin" = 'Yeadis Kidan Beg' WHERE slug = 'meseret-tsegie-and-endalkachew-kidanewold-yeadis-kidan-beg' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ዝናህ የገነነው · Latin: Zenah Yegenenew
UPDATE "Album" SET "titleLatin" = 'Zenah Yegenenew' WHERE slug = 'meseret-tsegie-and-endalkachew-kidanewold-znah-yegenenew' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አሜን በሉ ስገዱለት · Latin: Amien Belu Segedulet
UPDATE "Album" SET "titleLatin" = 'Amien Belu Segedulet' WHERE slug = 'meserete-kristos-choir-amen-belu-sgedulet' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አንተ ታላቅ ነህ · Latin: Ante Talaq Neh
UPDATE "Album" SET "titleLatin" = 'Ante Talaq Neh' WHERE slug = 'meserete-kristos-choir-ante-talaq-neh' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ድሉ የጌታችን ነው · Latin: Delu Yegietachen New
UPDATE "Album" SET "titleLatin" = 'Delu Yegietachen New' WHERE slug = 'meserete-kristos-choir-dlu-yegetachn-new' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ጌታ ክበር ለዘለዓለም · Latin: Gieta Keber Lezelalem
UPDATE "Album" SET "titleLatin" = 'Gieta Keber Lezelalem' WHERE slug = 'meserete-kristos-choir-geta-kber-lezelealem' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ታለፈ ያ ዘመን · Latin: Talefe Ya Zemen
UPDATE "Album" SET "titleLatin" = 'Talefe Ya Zemen' WHERE slug = 'mesfin-gutu-talefe-ya-zemen' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ተሻገር ያለው · Latin: Teshager Yalew
UPDATE "Album" SET "titleLatin" = 'Teshager Yalew' WHERE slug = 'mesfin-gutu-teshager-yalew' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ተዉኝማ · Latin: Tewugnema
UPDATE "Album" SET "titleLatin" = 'Tewugnema' WHERE slug = 'mesfin-gutu-tewunyma' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እከተልሃለሁ · Latin: Eketelehalehu
UPDATE "Album" SET "titleLatin" = 'Eketelehalehu' WHERE slug = 'meskerem-getu-eketelhalehu' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ይፍሰስ · Latin: Yifses
UPDATE "Album" SET "titleLatin" = 'Yifses' WHERE slug = 'mezmure-dawit-yfses' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እውነተኛ ሰላም · Latin: Ewnetegna Selam
UPDATE "Album" SET "titleLatin" = 'Ewnetegna Selam' WHERE slug = 'nahom-markos-ewnetenya-selam' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ማን ብዬ ልጥራ ስምህን · Latin: Man Beyie Letra Semehen
UPDATE "Album" SET "titleLatin" = 'Man Beyie Letra Semehen' WHERE slug = 'natnael-taye-man-bye-ltra-smhn' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ብርሃን ወጣልኝ · Latin: Berhan Wetalegn
UPDATE "Album" SET "titleLatin" = 'Berhan Wetalegn' WHERE slug = 'nazareth-amanuel-shebsheba-choir-brhan-wetalny' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ማዳኑ ከማዕበሉ ፈጥኗል · Latin: Madanu Kemaebelu Fetnual
UPDATE "Album" SET "titleLatin" = 'Madanu Kemaebelu Fetnual' WHERE slug = 'nazareth-amanuel-shebsheba-choir-madanu-kemaebelu-fetnwel' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አለኝ ብዙ ምሥጋና · Latin: Alegn Bezu Mesgana
UPDATE "Album" SET "titleLatin" = 'Alegn Bezu Mesgana' WHERE slug = 'netsanet-assefa-aleny-bzu-msgana' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እኔ የማመልከው · Latin: Enie Yemamelkew
UPDATE "Album" SET "titleLatin" = 'Enie Yemamelkew' WHERE slug = 'north-nazareth-meserete-kristos-church-children-ene-yemamelkew' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ልቀህ ታይ · Latin: Likeh Tay
UPDATE "Album" SET "titleLatin" = 'Likeh Tay' WHERE slug = 'nuhamin-teferi-lqeh-tay' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አልጥልህም አልተውህም · Latin: Altelehem Altewehem
UPDATE "Album" SET "titleLatin" = 'Altelehem Altewehem' WHERE slug = 'redda-abraham-altlhm-altewhm' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ጌታ ብቻ ታማኝ ነው · Latin: Gieta Becha Tamagn New
UPDATE "Album" SET "titleLatin" = 'Gieta Becha Tamagn New' WHERE slug = 'roman-lorenso-geta-bcha-tamany-new' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ነገሩ ተገለበጠ · Latin: Negeru Tegelebete
UPDATE "Album" SET "titleLatin" = 'Negeru Tegelebete' WHERE slug = 'roman-samuel-negeru-tegelebete' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ሰማያዊ ዜግነት · Latin: Semayawi Ziegenet
UPDATE "Album" SET "titleLatin" = 'Semayawi Ziegenet' WHERE slug = 'ruth-tadesse-semayawi-zenyet' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- የእኔ ዓለሜ · Latin: Yene Aleme
UPDATE "Album" SET "titleLatin" = 'Yene Aleme' WHERE slug = 'samrawit-sizar-yeene-aleme' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- በእግዚአብሔር ዓለም · Latin: BeEgziabhier Alem
UPDATE "Album" SET "titleLatin" = 'BeEgziabhier Alem' WHERE slug = 'samuel-negussie-beegziabher-alem' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ኢየሱስ ዋናዬ ነው · Latin: Eyesus Wanaye New
UPDATE "Album" SET "titleLatin" = 'Eyesus Wanaye New' WHERE slug = 'samuel-negussie-iyesus-wanaye-new' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ምሳሌ የሌለህ · Latin: Misale Yeleleh
UPDATE "Album" SET "titleLatin" = 'Misale Yeleleh' WHERE slug = 'samuel-tesfamichael-msale-yeleleh' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አልደራደርም · Latin: Alederaderem
UPDATE "Album" SET "titleLatin" = 'Alederaderem' WHERE slug = 'selam-desta-alderaderm' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አመልክሃለሁ · Latin: Amelkehalehu
UPDATE "Album" SET "titleLatin" = 'Amelkehalehu' WHERE slug = 'semereab-abiyo-amelkhalehu' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ኢየሱስ ትክክል · Latin: Eyesus Tekekel
UPDATE "Album" SET "titleLatin" = 'Eyesus Tekekel' WHERE slug = 'senait-engeda-iyesus-tkkl' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ሞገሴ ነህ · Latin: Mogesie Neh
UPDATE "Album" SET "titleLatin" = 'Mogesie Neh' WHERE slug = 'shimeles-filate-mogese-neh' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ፍቅር ከመቃብር በላይ · Latin: Feqer Kemeqaber Belay
UPDATE "Album" SET "titleLatin" = 'Feqer Kemeqaber Belay' WHERE slug = 'sofia-shibabaw-fqr-kemeqabr-belay' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ፍጠንልኝ · Latin: Fetenelegn
UPDATE "Album" SET "titleLatin" = 'Fetenelegn' WHERE slug = 'sofia-shibabaw-ftenlny' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- መዓዛዬ ነህ · Latin: Meazayie Neh
UPDATE "Album" SET "titleLatin" = 'Meazayie Neh' WHERE slug = 'solomon-yirga-meazaye-neh' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ይገርማል · Latin: Yegermal
UPDATE "Album" SET "titleLatin" = 'Yegermal' WHERE slug = 'solomon-yirga-ygermal' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- የዜማ ጊዜ ደረሰ · Latin: Yeziema Gizie Derese
UPDATE "Album" SET "titleLatin" = 'Yeziema Gizie Derese' WHERE slug = 'suraphel-demissie-yezema-gize-derese' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- መፈታቴን አውጃለሁ · Latin: Mefetatien Awejalehu
UPDATE "Album" SET "titleLatin" = 'Mefetatien Awejalehu' WHERE slug = 'tadesse-eshete-mefetaten-awjalehu' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- የታረደው በግ · Latin: Yetaredew Beg
UPDATE "Album" SET "titleLatin" = 'Yetaredew Beg' WHERE slug = 'tadesse-eshete-yetaredew-beg' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ታማኝ ነው እግዚአብሔር · Latin: Tamagn New Egziabhier
UPDATE "Album" SET "titleLatin" = 'Tamagn New Egziabhier' WHERE slug = 'tadesse-mekuria-tamany-new-egziabher' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አኬል ዳማ · Latin: Akiel Dama
UPDATE "Album" SET "titleLatin" = 'Akiel Dama' WHERE slug = 'tamrat-haile-akel-dama' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- በድብብቆሽ ቀኑ እንዳያልፍ · Latin: Bedebebeqosh Qenu Endayalf
UPDATE "Album" SET "titleLatin" = 'Bedebebeqosh Qenu Endayalf' WHERE slug = 'tamrat-haile-bedbbqosh-qenu-endayalf' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እግዚአብሔር አዋቂ ነው · Latin: Egziabhier Awaqi New
UPDATE "Album" SET "titleLatin" = 'Egziabhier Awaqi New' WHERE slug = 'tamrat-haile-egziabher-awaqi-new' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እግዚአብሔር ተራራዬን አናገረው · Latin: Egziabhier Terarayien Anagerew
UPDATE "Album" SET "titleLatin" = 'Egziabhier Terarayien Anagerew' WHERE slug = 'tamrat-haile-egziabher-terarayen-anagerew' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ኢየሱስ ገናና ነው · Latin: Eyesus Genana New
UPDATE "Album" SET "titleLatin" = 'Eyesus Genana New' WHERE slug = 'tamrat-haile-iyesus-genana-new' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ወንድም ጋሼ · Latin: Wendim Gashe
UPDATE "Album" SET "titleLatin" = 'Wendim Gashe' WHERE slug = 'tamrat-haile-wendm-gashe' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ደግ ነህ · Latin: Deg Neh
UPDATE "Album" SET "titleLatin" = 'Deg Neh' WHERE slug = 'tekeste-getnet-deg-neh' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እወራረዳለሁ · Latin: Eweraredalehu
UPDATE "Album" SET "titleLatin" = 'Eweraredalehu' WHERE slug = 'tekeste-getnet-eweraredalehu' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ነገሥታት ቢቀየሩ · Latin: Negestat Biqeyeru
UPDATE "Album" SET "titleLatin" = 'Negestat Biqeyeru' WHERE slug = 'tekeste-getnet-negestat-biqeyeru' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እፈር ጠላቴ · Latin: Ifer Telate
UPDATE "Album" SET "titleLatin" = 'Ifer Telate' WHERE slug = 'temesgen-elias-efer-telate' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ፋሬስ · Latin: Fares
UPDATE "Album" SET "titleLatin" = 'Fares' WHERE slug = 'temesgen-markos-fares' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ኃይል አለ · Latin: Hail Ale
UPDATE "Album" SET "titleLatin" = 'Hail Ale' WHERE slug = 'temesgen-markos-hayl-ale' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ላታደርግ ላትፈፅም · Latin: Lataderg Latfetsem
UPDATE "Album" SET "titleLatin" = 'Lataderg Latfetsem' WHERE slug = 'temesgen-markos-lataderg-latfetsm' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ሰው ቢጠየቅ · Latin: Sew Biteyeq
UPDATE "Album" SET "titleLatin" = 'Sew Biteyeq' WHERE slug = 'temesgen-markos-sew-biteyeq' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አያምረኝም · Latin: Ayamregnm
UPDATE "Album" SET "titleLatin" = 'Ayamregnm' WHERE slug = 'teodros-tadesse-ayamrenym' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- የካሳ ዘመን · Latin: Yekasa Zemen
UPDATE "Album" SET "titleLatin" = 'Yekasa Zemen' WHERE slug = 'teodros-tadesse-yekasa-zemen' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ወጥመዱ ተሰብሮ አመለጥኩኝ · Latin: Wetmedu Tesebro Ameletkugn
UPDATE "Album" SET "titleLatin" = 'Wetmedu Tesebro Ameletkugn' WHERE slug = 'tesfaye-chala-wetmedu-tesebro-ameletkuny' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ይታይ · Latin: Yetay
UPDATE "Album" SET "titleLatin" = 'Yetay' WHERE slug = 'tesfaye-chala-ytay' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አዎን ይሆናል · Latin: Awon Yehonal
UPDATE "Album" SET "titleLatin" = 'Awon Yehonal' WHERE slug = 'tesfaye-gabisso-awon-yhonal' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ክርስቲያን ተሻገረ · Latin: Christian Teshagere
UPDATE "Album" SET "titleLatin" = 'Christian Teshagere' WHERE slug = 'tesfaye-gabisso-krstiyan-teshagere' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እግዚአብሔር ኃያል · Latin: Egziabhier Hayal
UPDATE "Album" SET "titleLatin" = 'Egziabhier Hayal' WHERE slug = 'tesfaye-gabisso-egziabher-hayal' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እግዚአብሔር መንፈስ ነው · Latin: Egziabhier Menfes New
UPDATE "Album" SET "titleLatin" = 'Egziabhier Menfes New' WHERE slug = 'tesfaye-gabisso-egziabher-menfes-new' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ምህረቱ አያልቅምና · Latin: Meheretu Ayalqemena
UPDATE "Album" SET "titleLatin" = 'Meheretu Ayalqemena' WHERE slug = 'tesfaye-gabisso-mhretu-ayalqmna' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ያይሃል · Latin: Yayehal
UPDATE "Album" SET "titleLatin" = 'Yayehal' WHERE slug = 'tesfaye-gabisso-yayhal' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- የመስቀል ፍቅርህ · Latin: Yemeskel Fekereh
UPDATE "Album" SET "titleLatin" = 'Yemeskel Fekereh' WHERE slug = 'tselot-seyoum-yemesqel-fqrh' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- አመልከዋለሁ · Latin: Amelkewalehu
UPDATE "Album" SET "titleLatin" = 'Amelkewalehu' WHERE slug = 'workneh-alaro-amelkewalehu' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ከእሳት ውስጥ የነጠቀኝ · Latin: Kesat West Yeneteqegn
UPDATE "Album" SET "titleLatin" = 'Kesat West Yeneteqegn' WHERE slug = 'workneh-alaro-keesat-wst-yeneteqeny' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ተመስገን · Latin: Temesgen
UPDATE "Album" SET "titleLatin" = 'Temesgen' WHERE slug = 'yishak-sedik-temesgen' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ሃሳቤን ፈውሰው · Latin: Hasaben Fewesew
UPDATE "Album" SET "titleLatin" = 'Hasaben Fewesew' WHERE slug = 'yohannes-belay-hasaben-fewsew' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ጽድቁን · Latin: Tsedqun
UPDATE "Album" SET "titleLatin" = 'Tsedqun' WHERE slug = 'yohannes-belay-tsdqun' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እርስቴ ነህ · Latin: Erestie Neh
UPDATE "Album" SET "titleLatin" = 'Erestie Neh' WHERE slug = 'yohannes-girma-erste-neh' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ይወደናል · Latin: Yiwedenal
UPDATE "Album" SET "titleLatin" = 'Yiwedenal' WHERE slug = 'yishak-sedik-ywedenal' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ስንቱን ላውራ · Latin: Sentun Lawra
UPDATE "Album" SET "titleLatin" = 'Sentun Lawra' WHERE slug = 'yosef-bekele-sntun-lawra' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ኑሮዬ በኪዳን ነው · Latin: Nuroyie Bekidan New
UPDATE "Album" SET "titleLatin" = 'Nuroyie Bekidan New' WHERE slug = 'yosef-kassa-nuroye-bekidan-new' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ተነሺና አብሪ · Latin: Teneshina Abri
UPDATE "Album" SET "titleLatin" = 'Teneshina Abri' WHERE slug = 'yosef-kassa-teneshina-abri' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ዝምታው · Latin: Zemetaw
UPDATE "Album" SET "titleLatin" = 'Zemetaw' WHERE slug = 'yosef-kassa-zmtaw' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ደረሰልኝ · Latin: Dereselegn
UPDATE "Album" SET "titleLatin" = 'Dereselegn' WHERE slug = 'zekariyas-getachew-dereselny' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- empty album: Addis Ababa Mekane Yesus Choir Ha / ሥሙ የተቀደሰና የተፈራ ነው
DELETE FROM "Album" a WHERE a.slug = 'addis-ababa-mekane-yesus-choir-ha-smu-yeteqedesena-yetefera-new' AND NOT EXISTS (SELECT 1 FROM "Song" s WHERE s."albumId" = a.id);

-- empty album: Bereket Lemma / ያቦቅን ስሻገር
DELETE FROM "Album" a WHERE a.slug = 'bereket-lemma-yaboqn-sshager' AND NOT EXISTS (SELECT 1 FROM "Song" s WHERE s."albumId" = a.id);

-- empty album: Ephrem Alemu / መዳኔ በቃኝ
DELETE FROM "Album" a WHERE a.slug = 'ephrem-alemu-medane-beqany' AND NOT EXISTS (SELECT 1 FROM "Song" s WHERE s."albumId" = a.id);

-- empty album: Habtamu Mekonnen / ምድረበዳን ማን ተስፋ ያደርጋል
DELETE FROM "Album" a WHERE a.slug = 'habtamu-mekonnen-mdrebedan-man-tesfa-yadergal' AND NOT EXISTS (SELECT 1 FROM "Song" s WHERE s."albumId" = a.id);

-- empty album: Kefa Mideksa / Amlak Alegn Enie
DELETE FROM "Album" a WHERE a.slug = 'kefa-mideksa-amlak-aleny-enie' AND NOT EXISTS (SELECT 1 FROM "Song" s WHERE s."albumId" = a.id);

-- empty album: Durame Kale Hiywot Neftalem Choir / ለካ እግዚአብሔር ነው የጠራን
DELETE FROM "Album" a WHERE a.slug = 'neftalem-choir-leka-egziabher-new-yeteran' AND NOT EXISTS (SELECT 1 FROM "Song" s WHERE s."albumId" = a.id);

-- empty album: Sofia Shibabaw / Other
DELETE FROM "Album" a WHERE a.slug = 'sofia-shibabaw-other' AND NOT EXISTS (SELECT 1 FROM "Song" s WHERE s."albumId" = a.id);

-- empty album: Tselot Seyoum / የሕይወት ቃል አለህና
DELETE FROM "Album" a WHERE a.slug = 'tselot-seyoum-yehywet-qal-alehna' AND NOT EXISTS (SELECT 1 FROM "Song" s WHERE s."albumId" = a.id);

-- empty album: Yohannes Bekele / Singles
DELETE FROM "Album" a WHERE a.slug = 'yohannes-bekele-singles' AND NOT EXISTS (SELECT 1 FROM "Song" s WHERE s."albumId" = a.id);

-- empty album: Yohannes Belay / Yohannes Belay/Ladnikih
DELETE FROM "Album" a WHERE a.slug = 'yohannes-belay-yohannes-belayladnikih' AND NOT EXISTS (SELECT 1 FROM "Song" s WHERE s."albumId" = a.id);

-- empty album: Yosef Kassa / ነጠላ
DELETE FROM "Album" a WHERE a.slug = 'yosef-kassa-netela' AND NOT EXISTS (SELECT 1 FROM "Song" s WHERE s."albumId" = a.id);

-- Oromo: Phawulos Tegeny / ጋላታን ቃባ → Galatan Qaba
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'Galatan Qaba' WHERE slug = 'galatan-qaba-phawulos-tegeny' AND title = 'ጋላታን ቃባ' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Taliilee Fiqruu / ገለቶሚ → Galatoomi
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'Galatoomi' WHERE slug = 'galatoomi-taliilee-fiqruu' AND title = 'ገለቶሚ' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Taliilee Fiqruu / ጂሬኚ ኪያ → Jireenyi Kiyya
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'Jireenyi Kiyya' WHERE slug = 'jireenyi-kiyya-taliilee-fiqruu' AND title = 'ጂሬኚ ኪያ' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Amanuel Tebo Gnorie / Birmaduu Baaneerra → Birmaduu Baaneerra
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om') WHERE slug = 'birmaduu-baaneerra-amanuel-tebo-nyorie' AND title = 'Birmaduu Baaneerra' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Kefa Mideksa / {{{መዝሙር1}}} → Waaqayyoon Tiksee Kiyya
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'Waaqayyoon Tiksee Kiyya' WHERE slug = 'waaqayyoon-tiksee-kiyya-kefa-mideksa' AND title = '{{{መዝሙር1}}}' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Amanuel Tebo Gnorie / Qoqqoodamuun Haa Gahu → Qoqqoodamuun Haa Gahu
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om') WHERE slug = 'qoqqoodamuun-haa-gahu-amanuel-tebo-nyorie' AND title = 'Qoqqoodamuun Haa Gahu' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Amanuel Tebo Gnorie / Gara Onnee Kee → Gara Onnee Kee
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om') WHERE slug = 'gara-onnee-kee-amanuel-tebo-nyorie' AND title = 'Gara Onnee Kee' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Phawulos Tegeny / ጋላታ እራቲ → Galata Irrati
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'Galata Irrati' WHERE slug = 'galata-irrati-phawulos-tegeny' AND title = 'ጋላታ እራቲ' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Phawulos Tegeny / ማሊፍ ጫል ጀታ → Maallif Cal Jetta
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'Maallif Cal Jetta' WHERE slug = 'maallif-cal-jetta-phawulos-tegeny' AND title = 'ማሊፍ ጫል ጀታ' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Phawulos Tegeny / ናት ኡልፋታ → Natti Ulfaata
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'Natti Ulfaata' WHERE slug = 'natti-ulfaata-phawulos-tegeny' AND title = 'ናት ኡልፋታ' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Taliilee Fiqruu / ዬሱስ አቲ አዳ → Yesus Ati Adda
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'Yesus Ati Adda' WHERE slug = 'yesus-ati-adda-taliilee-fiqruu' AND title = 'ዬሱስ አቲ አዳ' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Amanuel Tebo Gnorie / Miila Kee Jala → Miila Kee Jala
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om') WHERE slug = 'miila-kee-jala-amanuel-tebo-nyorie' AND title = 'Miila Kee Jala' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Taliilee Fiqruu / ሞቱማ ዋቀዮ → Mootummaa Waaqayyoo
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'Mootummaa Waaqayyoo' WHERE slug = 'mootummaa-waaqayyoo-taliilee-fiqruu' AND title = 'ሞቱማ ዋቀዮ' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Taliilee Fiqruu / ኣናፍ ጄቴ → Anaaf Jettee
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'Anaaf Jettee' WHERE slug = 'anaaf-jettee-taliilee-fiqruu' AND title = 'ኣናፍ ጄቴ' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Phawulos Tegeny / {{{መዝሙር3}}} → Gooftaan Dubbii Galagalcheera
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'Gooftaan Dubbii Galagalcheera' WHERE slug = 'gooftaan-dubbii-galagalcheera-phawulos-tegeny' AND title = '{{{መዝሙር3}}}' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Taliilee Fiqruu / ዬሱስ ዬሱስ ጄዱ መሌ → Yesus Yesus Jedhu Malee
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'Yesus Yesus Jedhu Malee' WHERE slug = 'yesus-yesus-jedhu-malee-taliilee-fiqruu' AND title = 'ዬሱስ ዬሱስ ጄዱ መሌ' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Amanuel Tebo Gnorie / Harka Waaqaa → Harka Waaqaa
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om') WHERE slug = 'harka-waaqaa-amanuel-tebo-nyorie' AND title = 'Harka Waaqaa' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Amanuel Tebo Gnorie / Dhiifama Keen → Dhiifama Keen
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om') WHERE slug = 'dhiifama-keen-amanuel-tebo-nyorie' AND title = 'Dhiifama Keen' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Amanuel Tebo Gnorie / Araaraan Nu Ilaali → Araaraan Nu Ilaali
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om') WHERE slug = 'araaraan-nu-ilaali-amanuel-tebo-nyorie' AND title = 'Araaraan Nu Ilaali' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Amanuel Tebo Gnorie / Eloohii → Eloohii
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om') WHERE slug = 'eloohii-amanuel-tebo-nyorie' AND title = 'Eloohii' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Amanuel Tebo Gnorie / Waaqayyoon Tiksee Kiyya → Waaqayyoon Tiksee Kiyya
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om') WHERE slug = 'waaqayyoon-tiksee-kiyya-amanuel-tebo-nyorie' AND title = 'Waaqayyoon Tiksee Kiyya' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Amanuel Tebo Gnorie / Kadhannaa → Kadhannaa
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om') WHERE slug = 'kadhannaa-amanuel-tebo-nyorie' AND title = 'Kadhannaa' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Amanuel Tebo Gnorie / Kee Ajaa'iba → Kee Ajaa'iba
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om') WHERE slug = 'kee-ajaaiba-amanuel-tebo-nyorie' AND title = 'Kee Ajaa''iba' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Amanuel Tebo Gnorie / Abbaa Koo → Abbaa Koo
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om') WHERE slug = 'abbaa-koo-amanuel-tebo-nyorie' AND title = 'Abbaa Koo' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Amanuel Tebo Gnorie / Hin Quufu → Hin Quufu
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om') WHERE slug = 'hin-quufu-amanuel-tebo-nyorie' AND title = 'Hin Quufu' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Phawulos Tegeny / ዲዳሚ አርፋኑ → Didamii Arfanuu
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'Didamii Arfanuu' WHERE slug = 'didamii-arfanuu-phawulos-tegeny' AND title = 'ዲዳሚ አርፋኑ' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Phawulos Tegeny / ሃሌሉያ → Haalleluuyyaa
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'Haalleluuyyaa' WHERE slug = 'haalleluuyyaa-phawulos-tegeny' AND title = 'ሃሌሉያ' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Phawulos Tegeny / ካን ኬ → Kan Kee
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'Kan Kee' WHERE slug = 'kan-kee-phawulos-tegeny' AND title = 'ካን ኬ' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Phawulos Tegeny / ጐፍታ ኮ → Goofta Koo
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'Goofta Koo' WHERE slug = 'goofta-koo-phawulos-tegeny' AND title = 'ጐፍታ ኮ' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Taliilee Fiqruu / ሞቱማን ኬ → Mootummaan Kee
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'Mootummaan Kee' WHERE slug = 'mootummaan-kee-taliilee-fiqruu' AND title = 'ሞቱማን ኬ' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Taliilee Fiqruu / መቃ መቃ ጫሉ → Maqaa Maqaa Caalu
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'Maqaa Maqaa Caalu' WHERE slug = 'maqaa-maqaa-caalu-taliilee-fiqruu' AND title = 'መቃ መቃ ጫሉ' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Taliilee Fiqruu / በራ ኮ ከን ነ ሀፌ → Bara Koo Kana Hafe
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'Bara Koo Kana Hafe' WHERE slug = 'bara-koo-kana-hafe-taliilee-fiqruu' AND title = 'በራ ኮ ከን ነ ሀፌ' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Taliilee Fiqruu / አን ገለታ ቀባ → An Galata Qaba
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'An Galata Qaba' WHERE slug = 'an-galata-qaba-taliilee-fiqruu' AND title = 'አን ገለታ ቀባ' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Taliilee Fiqruu / ከን ኑ ካሱ ረቢ → Kan Nu Kaasu Rabbi
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'Kan Nu Kaasu Rabbi' WHERE slug = 'kan-nu-kaasu-rabbi-taliilee-fiqruu' AND title = 'ከን ኑ ካሱ ረቢ' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Oromo: Taliilee Fiqruu / ቃበዱ → Qaabadhu
UPDATE "Song" SET "languageId" = (SELECT id FROM "Language" WHERE code = 'om'), title = 'Qaabadhu' WHERE slug = 'qaabadhu-taliilee-fiqruu' AND title = 'ቃበዱ' AND "languageId" = (SELECT id FROM "Language" WHERE code = 'am');

-- Addisu Worku/Yemesqelu Feqer/Tez Yelegnal → ትዝ ይለኛል · Latin: Tez Yelegnal
UPDATE "Song" SET title = 'ትዝ ይለኛል', "titleLatin" = 'Tez Yelegnal' WHERE slug = 'addisu-workuyemesqelu-feqertez-yelenyal-addisu-worku' AND title IS NOT DISTINCT FROM 'Addisu Worku/Yemesqelu Feqer/Tez Yelegnal' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Daniel Amdemichael/Selam/Ersu New → እርሱ ነው · Latin: Ersu New
UPDATE "Song" SET title = 'እርሱ ነው', "titleLatin" = 'Ersu New' WHERE slug = 'daniel-amdemichaelselamersu-new-daniel-amdemichael' AND title IS NOT DISTINCT FROM 'Daniel Amdemichael/Selam/Ersu New' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Azeb Hailu/Ashenafi Negn/Mulu Sewenet → Mulu Sewenet
UPDATE "Song" SET title = 'Mulu Sewenet', "titleLatin" = 'Mulu Sewenet' WHERE slug = 'azeb-hailuashenafi-nenymulu-sewenet-azeb-hailu' AND title IS NOT DISTINCT FROM 'Azeb Hailu/Ashenafi Negn/Mulu Sewenet' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Holy Ghost Fireማ → Holy Ghost Fire (stray letter)
UPDATE "Song" SET title = 'Holy Ghost Fire' WHERE slug = 'holy-ghost-fire-bereket-tesfaye' AND title IS NOT DISTINCT FROM 'Holy Ghost Fireማ';

-- Tesfaye Chala/Bamare Qenie/Fiteh Endetsehay Yaberal → ፊትህ እንደ ፀሐይ ያበራል · Latin: Fiteh Endetsehay Yaberal
UPDATE "Song" SET title = 'ፊትህ እንደ ፀሐይ ያበራል', "titleLatin" = 'Fiteh Endetsehay Yaberal' WHERE slug = 'tesfaye-chalabamare-qeniefiteh-endetsehay-yaberal-tesfaye-chala' AND title IS NOT DISTINCT FROM 'Tesfaye Chala/Bamare Qenie/Fiteh Endetsehay Yaberal' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Agegnehu Yideg/Haylegna Endante Yelem/Weletaw → ውለታው · Latin: Weletaw
UPDATE "Song" SET title = 'ውለታው', "titleLatin" = 'Weletaw' WHERE slug = 'agenyehu-yideghaylenya-endante-yelemweletaw-agenyehu-yideg' AND title IS NOT DISTINCT FROM 'Agegnehu Yideg/Haylegna Endante Yelem/Weletaw' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Daniel Amdemichael/Yehonal/Yehonegn Tela → የሆነኝ ጥላ · Latin: Yehonegn Tela
UPDATE "Song" SET title = 'የሆነኝ ጥላ', "titleLatin" = 'Yehonegn Tela' WHERE slug = 'daniel-amdemichaelyehonalyehoneny-tela-daniel-amdemichael' AND title IS NOT DISTINCT FROM 'Daniel Amdemichael/Yehonal/Yehonegn Tela' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Kalkidan Tilahun/Chelemayen Geta Eyabera/Misgana Tewedalehena → ምስጋና ትወዳለህና · Latin: Misgana Tewedalehena
UPDATE "Song" SET title = 'ምስጋና ትወዳለህና', "titleLatin" = 'Misgana Tewedalehena' WHERE slug = 'kalkidan-tilahunchelemayen-geta-eyaberamisgana-tewedalehena-kalkidan-tilahun' AND title IS NOT DISTINCT FROM 'Kalkidan Tilahun/Chelemayen Geta Eyabera/Misgana Tewedalehena' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Mesfin Gutu/Teshager Yalew/Ante Yenie → አንተ የኔ · Latin: Ante Yenie
UPDATE "Song" SET title = 'አንተ የኔ', "titleLatin" = 'Ante Yenie' WHERE slug = 'mesfin-gututeshager-yalewante-yenie-mesfin-gutu' AND title IS NOT DISTINCT FROM 'Mesfin Gutu/Teshager Yalew/Ante Yenie' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- ፬) አንድ ጊዜ አስበኝ ብዬ → አንድ ጊዜ አስበኝ ብዬ
UPDATE "Song" SET title = 'አንድ ጊዜ አስበኝ ብዬ' WHERE slug = 'track-4-samuel-borsamo' AND title IS NOT DISTINCT FROM '፬) አንድ ጊዜ አስበኝ ብዬ';

-- Tesfaye Gabisso/Yenazretu Eyesus/Egziabhier Sireda → እግዚአብሔር ሲረዳ · Latin: Egziabhier Sireda
UPDATE "Song" SET title = 'እግዚአብሔር ሲረዳ', "titleLatin" = 'Egziabhier Sireda' WHERE slug = 'tesfaye-gabissoyenazretu-eyesusegziabhier-sireda-tesfaye-gabisso' AND title IS NOT DISTINCT FROM 'Tesfaye Gabisso/Yenazretu Eyesus/Egziabhier Sireda' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Addisu Worku/Yemesqelu Feqer/Kebur Kebur → ክቡር ክቡር · Latin: Kebur Kebur
UPDATE "Song" SET title = 'ክቡር ክቡር', "titleLatin" = 'Kebur Kebur' WHERE slug = 'addisu-workuyemesqelu-feqerkebur-kebur-addisu-worku' AND title IS NOT DISTINCT FROM 'Addisu Worku/Yemesqelu Feqer/Kebur Kebur' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Kalkidan Tilahun/Beyet Hager New Egziabhier/Ante Melkam Neh → አንተ መልካም ነህ · Latin: Ante Melkam Neh
UPDATE "Song" SET title = 'አንተ መልካም ነህ', "titleLatin" = 'Ante Melkam Neh' WHERE slug = 'kalkidan-tilahunbeyet-hager-new-egziabhierante-melkam-neh-kalkidan-tilahun' AND title IS NOT DISTINCT FROM 'Kalkidan Tilahun/Beyet Hager New Egziabhier/Ante Melkam Neh' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Awtaru Kebede/Lelitu Nega/Feqreh Tekus New → Feqreh Tekus New
UPDATE "Song" SET title = 'Feqreh Tekus New', "titleLatin" = 'Feqreh Tekus New' WHERE slug = 'awtaru-kebedelelitu-negafeqreh-tekus-new-awtaru-kebede' AND title IS NOT DISTINCT FROM 'Awtaru Kebede/Lelitu Nega/Feqreh Tekus New' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Yosef Bekele/Baleweletayie Gieta/Weletaw Bezabegn → ውለታው በዛብኝ · Latin: Weletaw Bezabegn
UPDATE "Song" SET title = 'ውለታው በዛብኝ', "titleLatin" = 'Weletaw Bezabegn' WHERE slug = 'yosef-bekelebaleweletayie-gietaweletaw-bezabeny-yosef-bekele' AND title IS NOT DISTINCT FROM 'Yosef Bekele/Baleweletayie Gieta/Weletaw Bezabegn' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Bethlehem Wolde/Cher Neh/Balewuletayie → ባለውለታዬ · Latin: Balewuletayie
UPDATE "Song" SET title = 'ባለውለታዬ', "titleLatin" = 'Balewuletayie' WHERE slug = 'bethlehem-woldecher-nehbalewuletayie-bethlehem-wolde' AND title IS NOT DISTINCT FROM 'Bethlehem Wolde/Cher Neh/Balewuletayie' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Daniel Amdemichael/Yehonal/Oho Yeredagnen → ኦሆ የረዳኝን · Latin: Oho Yeredagnen
UPDATE "Song" SET title = 'ኦሆ የረዳኝን', "titleLatin" = 'Oho Yeredagnen' WHERE slug = 'daniel-amdemichaelyehonaloho-yeredanyen-daniel-amdemichael' AND title IS NOT DISTINCT FROM 'Daniel Amdemichael/Yehonal/Oho Yeredagnen' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Kalkidan Tilahun/Atelewawetem/Gera Alegabam → ግራ አልጋባም · Latin: Gera Alegabam
UPDATE "Song" SET title = 'ግራ አልጋባም', "titleLatin" = 'Gera Alegabam' WHERE slug = 'kalkidan-tilahunatelewawetemgera-alegabam-kalkidan-tilahun' AND title IS NOT DISTINCT FROM 'Kalkidan Tilahun/Atelewawetem/Gera Alegabam' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Agegnehu Yideg/Haylegna Endante Yelem/Haylegna Endante Yelem → ኃይለኛ እንዳንተ የለም · Latin: Haylegna Endante Yelem
UPDATE "Song" SET title = 'ኃይለኛ እንዳንተ የለም', "titleLatin" = 'Haylegna Endante Yelem' WHERE slug = 'agenyehu-yideghaylenya-endante-yelemhaylenya-endante-yelem-agenyehu-yideg' AND title IS NOT DISTINCT FROM 'Agegnehu Yideg/Haylegna Endante Yelem/Haylegna Endante Yelem' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Addisu Worku/Yemesqelu Feqer/Demun Lenie Afeso → ደሙን ለእኔ አፍሶ · Latin: Demun Lenie Afeso
UPDATE "Song" SET title = 'ደሙን ለእኔ አፍሶ', "titleLatin" = 'Demun Lenie Afeso' WHERE slug = 'addisu-workuyemesqelu-feqerdemun-lenie-afeso-addisu-worku' AND title IS NOT DISTINCT FROM 'Addisu Worku/Yemesqelu Feqer/Demun Lenie Afeso' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Azeb Hailu/Embi/Melas Hulu → ምላስ ሁሉ · Latin: Melas Hulu
UPDATE "Song" SET title = 'ምላስ ሁሉ', "titleLatin" = 'Melas Hulu' WHERE slug = 'azeb-hailuembimelas-hulu-azeb-hailu' AND title IS NOT DISTINCT FROM 'Azeb Hailu/Embi/Melas Hulu' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Mesfin Gutu/Endihu Bewaza/Tesfayie → ተስፋዬ · Latin: Tesfayie
UPDATE "Song" SET title = 'ተስፋዬ', "titleLatin" = 'Tesfayie' WHERE slug = 'mesfin-gutuendihu-bewazatesfayie-mesfin-gutu' AND title IS NOT DISTINCT FROM 'Mesfin Gutu/Endihu Bewaza/Tesfayie' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Dereje Kebede/Adagnie Yesus/Ahadu Elalehugn → Ahadu Elalehugn
UPDATE "Song" SET title = 'Ahadu Elalehugn', "titleLatin" = 'Ahadu Elalehugn' WHERE slug = 'dereje-kebedeadanyie-yesusahadu-elalehuny-dereje-kebede' AND title IS NOT DISTINCT FROM 'Dereje Kebede/Adagnie Yesus/Ahadu Elalehugn' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Lealem Tilahun/Hailenem Yemiyastateqegn/Hailenem Yemiyastateqegn → Hailenem Yemiyastateqegn
UPDATE "Song" SET title = 'Hailenem Yemiyastateqegn', "titleLatin" = 'Hailenem Yemiyastateqegn' WHERE slug = 'lealem-tilahunhailenem-yemiyastateqenyhailenem-yemiyastateqeny-lealem-tilahun' AND title IS NOT DISTINCT FROM 'Lealem Tilahun/Hailenem Yemiyastateqegn/Hailenem Yemiyastateqegn' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Meserete Kristos Choir/Mesgana Melkam New/Mesgana Melkam New → ምሥጋና መልካም ነው · Latin: Mesgana Melkam New
UPDATE "Song" SET title = 'ምሥጋና መልካም ነው', "titleLatin" = 'Mesgana Melkam New' WHERE slug = 'meserete-kristos-choirmesgana-melkam-newmesgana-melkam-new-meserete-kristos-choi' AND title IS NOT DISTINCT FROM 'Meserete Kristos Choir/Mesgana Melkam New/Mesgana Melkam New' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Tamrat Haile/Egziabhier Terarayien Anagerew/Yajebe Sibeten → ያጀበ ሲበተን · Latin: Yajebe Sibeten
UPDATE "Song" SET title = 'ያጀበ ሲበተን', "titleLatin" = 'Yajebe Sibeten' WHERE slug = 'tamrat-haileegziabhier-terarayien-anagerewyajebe-sibeten-tamrat-haile' AND title IS NOT DISTINCT FROM 'Tamrat Haile/Egziabhier Terarayien Anagerew/Yajebe Sibeten' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Teodros Tadesse/Wa/Adegedegalew → አደገድጋለዉ · Latin: Adegedegalew
UPDATE "Song" SET title = 'አደገድጋለዉ', "titleLatin" = 'Adegedegalew' WHERE slug = 'teodros-tadessewaadegedegalew-teodros-tadesse' AND title IS NOT DISTINCT FROM 'Teodros Tadesse/Wa/Adegedegalew' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Tesfaye Chala/Lebarkew Gietayien Lebarkew/Ewedehalehu Gieta → እወድሃለሁ ጌታ · Latin: Ewedehalehu Gieta
UPDATE "Song" SET title = 'እወድሃለሁ ጌታ', "titleLatin" = 'Ewedehalehu Gieta' WHERE slug = 'tesfaye-chalalebarkew-gietayien-lebarkewewedehalehu-gieta-tesfaye-chala' AND title IS NOT DISTINCT FROM 'Tesfaye Chala/Lebarkew Gietayien Lebarkew/Ewedehalehu Gieta' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Tesfaye Chala/Yebelay Neh Gieta/Aderegelegn Teamer → አደረገልኝ ተአምር · Latin: Aderegelegn Teamer
UPDATE "Song" SET title = 'አደረገልኝ ተአምር', "titleLatin" = 'Aderegelegn Teamer' WHERE slug = 'tesfaye-chalayebelay-neh-gietaaderegeleny-teamer-tesfaye-chala' AND title IS NOT DISTINCT FROM 'Tesfaye Chala/Yebelay Neh Gieta/Aderegelegn Teamer' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Tesfaye Gabisso/Yenazretu Eyesus/Selewededkegn Wedehalew → Selewededkegn Wedehalew
UPDATE "Song" SET title = 'Selewededkegn Wedehalew', "titleLatin" = 'Selewededkegn Wedehalew' WHERE slug = 'tesfaye-gabissoyenazretu-eyesusselewededkeny-wedehalew-tesfaye-gabisso' AND title IS NOT DISTINCT FROM 'Tesfaye Gabisso/Yenazretu Eyesus/Selewededkegn Wedehalew' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- Yohannes Girma/Amlakie Destayie/Kemegegneteh Wediet Ehiedalehu → ከመገኘትህ ወዴት እሄዳለሁ · Latin: Kemegegneteh Wediet Ehiedalehu
UPDATE "Song" SET title = 'ከመገኘትህ ወዴት እሄዳለሁ', "titleLatin" = 'Kemegegneteh Wediet Ehiedalehu' WHERE slug = 'yohannes-girmaamlakie-destayiekemegenyeteh-wediet-ehiedalehu-yohannes-girma' AND title IS NOT DISTINCT FROM 'Yohannes Girma/Amlakie Destayie/Kemegegneteh Wediet Ehiedalehu' AND "titleLatin" IS NOT DISTINCT FROM NULL;

-- እግዚአብሔር ረዳቴ: Track 2 Adane Asnake Mamo → (none)
UPDATE "Song" SET "titleLatin" = NULL WHERE slug = 'track-2-adane-asnake-mamo-adane-asnake-mamo' AND "titleLatin" IS NOT DISTINCT FROM 'Track 2 Adane Asnake Mamo';

-- የጌቴሴማኒ: Yegethsemane/Yegetesemani → Yegethsemane
UPDATE "Song" SET "titleLatin" = 'Yegethsemane' WHERE slug = 'yegethsemaneyegetesemani-bereket-dejene' AND "titleLatin" IS NOT DISTINCT FROM 'Yegethsemane/Yegetesemani';

-- ኢየሱስ ከስም ሁሉ በላይ: Track 5 Adane Asnake Mamo → (none)
UPDATE "Song" SET "titleLatin" = NULL WHERE slug = 'track-5-adane-asnake-mamo-adane-asnake-mamo' AND "titleLatin" IS NOT DISTINCT FROM 'Track 5 Adane Asnake Mamo';

-- እጆችህ ሰሩኝ: Track 3 Adane Asnake Mamo → (none)
UPDATE "Song" SET "titleLatin" = NULL WHERE slug = 'track-3-adane-asnake-mamo-adane-asnake-mamo' AND "titleLatin" IS NOT DISTINCT FROM 'Track 3 Adane Asnake Mamo';

-- ምን አይነት ፍቅር ነው: Track 8 → (none)
UPDATE "Song" SET "titleLatin" = NULL WHERE slug = 'track-8-samuel-borsamo' AND "titleLatin" IS NOT DISTINCT FROM 'Track 8';

-- መባረክን የምታውቅ: Track 10 → (none)
UPDATE "Song" SET "titleLatin" = NULL WHERE slug = 'track-10-samuel-borsamo' AND "titleLatin" IS NOT DISTINCT FROM 'Track 10';

-- እግዚአብሔር ሆይ እንዴት ድንቅ ነህ: Track 7 → (none)
UPDATE "Song" SET "titleLatin" = NULL WHERE slug = 'track-7-samuel-borsamo' AND "titleLatin" IS NOT DISTINCT FROM 'Track 7';

-- ጓደኛ ምን ያህል ይቀርባል: Track 6 Adane Asnake Mamo → (none)
UPDATE "Song" SET "titleLatin" = NULL WHERE slug = 'track-6-adane-asnake-mamo-adane-asnake-mamo' AND "titleLatin" IS NOT DISTINCT FROM 'Track 6 Adane Asnake Mamo';

-- ማን ነው ደጉ ሳምራዊ: Track 11 Adane Asnake Mamo → (none)
UPDATE "Song" SET "titleLatin" = NULL WHERE slug = 'track-11-adane-asnake-mamo-adane-asnake-mamo' AND "titleLatin" IS NOT DISTINCT FROM 'Track 11 Adane Asnake Mamo';

-- እምነት: Track 4 Adane Asnake Mamo → (none)
UPDATE "Song" SET "titleLatin" = NULL WHERE slug = 'track-4-adane-asnake-mamo-adane-asnake-mamo' AND "titleLatin" IS NOT DISTINCT FROM 'Track 4 Adane Asnake Mamo';

-- ሕይወት በኢየሱስ: Track 7 Adane Asnake Mamo → (none)
UPDATE "Song" SET "titleLatin" = NULL WHERE slug = 'track-7-adane-asnake-mamo-adane-asnake-mamo' AND "titleLatin" IS NOT DISTINCT FROM 'Track 7 Adane Asnake Mamo';

-- በመስቀል የሞተው: Track 1 Adane Asnake Mamo → (none)
UPDATE "Song" SET "titleLatin" = NULL WHERE slug = 'track-1-adane-asnake-mamo-adane-asnake-mamo' AND "titleLatin" IS NOT DISTINCT FROM 'Track 1 Adane Asnake Mamo';

-- እሰጥሃለሁ ሕይወቴን: Track 8 Adane Asnake Mamo → (none)
UPDATE "Song" SET "titleLatin" = NULL WHERE slug = 'track-8-adane-asnake-mamo-adane-asnake-mamo' AND "titleLatin" IS NOT DISTINCT FROM 'Track 8 Adane Asnake Mamo';

-- ከሁሉ ያነስኩኝ በደለኛ: Track 9 Adane Asnake Mamo → (none)
UPDATE "Song" SET "titleLatin" = NULL WHERE slug = 'track-9-adane-asnake-mamo-adane-asnake-mamo' AND "titleLatin" IS NOT DISTINCT FROM 'Track 9 Adane Asnake Mamo';

-- ሌላ ስም ከቶ የለም: Track 10 Adane Asnake Mamo → (none)
UPDATE "Song" SET "titleLatin" = NULL WHERE slug = 'track-10-adane-asnake-mamo-adane-asnake-mamo' AND "titleLatin" IS NOT DISTINCT FROM 'Track 10 Adane Asnake Mamo';

-- ምህረቱ በቤቱ: Track 12 Adane Asnake Mamo → (none)
UPDATE "Song" SET "titleLatin" = NULL WHERE slug = 'track-12-adane-asnake-mamo-adane-asnake-mamo' AND "titleLatin" IS NOT DISTINCT FROM 'Track 12 Adane Asnake Mamo';

-- ወደ ደጆቹ በመገዛት: Track 13 Adane Asnake Mamo → (none)
UPDATE "Song" SET "titleLatin" = NULL WHERE slug = 'track-13-adane-asnake-mamo-adane-asnake-mamo' AND "titleLatin" IS NOT DISTINCT FROM 'Track 13 Adane Asnake Mamo';

-- የነፍሴ እረፍቷ: Track 14 Adane Asnake Mamo → (none)
UPDATE "Song" SET "titleLatin" = NULL WHERE slug = 'track-14-adane-asnake-mamo-adane-asnake-mamo' AND "titleLatin" IS NOT DISTINCT FROM 'Track 14 Adane Asnake Mamo';

-- Tensefsife → ተንሰፍስፌ
UPDATE "Song" SET title = 'ተንሰፍስፌ', "titleLatin" = 'Tensefsife' WHERE slug = 'tensefsife-yosef-aschalew' AND title IS NOT DISTINCT FROM 'Tensefsife' AND "titleLatin" IS NOT DISTINCT FROM 'Tensefsife';

-- Man Yiredal → ማን ይረዳል
UPDATE "Song" SET title = 'ማን ይረዳል', "titleLatin" = 'Man Yiredal' WHERE slug = 'man-yiredal-mesfin-gutu' AND title IS NOT DISTINCT FROM 'Man Yiredal' AND "titleLatin" IS NOT DISTINCT FROM 'Man Yiredal';

-- Wikipedia footnote markers like [1], then any other encoded brackets, then stray tags
UPDATE "Song" SET body = regexp_replace(body, '\s*&#91;\d+&#93;', '', 'g') WHERE body ~ '&#91;\d+&#93;';
UPDATE "Song" SET body = replace(replace(body, '&#91;', '['), '&#93;', ']') WHERE body LIKE '%&#9_;%';
UPDATE "Song" SET body = regexp_replace(body, '</?poem>|</?u\s*>', '', 'g') WHERE body ~ '</?poem>|</?u\s*>';

-- link in lyrics: ዙሪያየ ሲጨልምብኝ
UPDATE "Song" SET body = btrim(regexp_replace(body, '[ \t]*https?://\S+', '', 'g'), E' \n'), "youtubeUrl" = 'https://www.youtube.com/watch?v=18KJy0-ell8' WHERE slug = 'abietu-endante-manew-yosef-bekele' AND body ~ 'https?://';

-- link in lyrics: ማን ነው ደጉ ሳምራዊ
UPDATE "Song" SET body = btrim(regexp_replace(body, '[ \t]*https?://\S+', '', 'g'), E' \n'), "youtubeUrl" = 'https://www.youtube.com/watch?v=GyOBZdjqlzM' WHERE slug = 'track-11-adane-asnake-mamo-adane-asnake-mamo' AND body ~ 'https?://';

-- link in lyrics: ከሁሉ ያነስኩኝ በደለኛ
UPDATE "Song" SET body = btrim(regexp_replace(body, '[ \t]*https?://\S+', '', 'g'), E' \n'), "youtubeUrl" = 'https://www.youtube.com/watch?v=NwsgI-ZM-jo' WHERE slug = 'track-9-adane-asnake-mamo-adane-asnake-mamo' AND body ~ 'https?://';

-- link in lyrics: ሌላ ስም ከቶ የለም
UPDATE "Song" SET body = btrim(regexp_replace(body, '[ \t]*https?://\S+', '', 'g'), E' \n'), "youtubeUrl" = 'https://www.youtube.com/watch?v=jgJeUG6tB3M' WHERE slug = 'track-10-adane-asnake-mamo-adane-asnake-mamo' AND body ~ 'https?://';

-- link in lyrics: ምህረቱ በቤቱ
UPDATE "Song" SET body = btrim(regexp_replace(body, '[ \t]*https?://\S+', '', 'g'), E' \n'), "youtubeUrl" = 'https://www.youtube.com/watch?v=vZi2LflQ8WM' WHERE slug = 'track-12-adane-asnake-mamo-adane-asnake-mamo' AND body ~ 'https?://';

-- link in lyrics: ወደ ደጆቹ በመገዛት
UPDATE "Song" SET body = btrim(regexp_replace(body, '[ \t]*https?://\S+', '', 'g'), E' \n'), "youtubeUrl" = 'https://www.youtube.com/watch?v=fDb8yNs_X8s' WHERE slug = 'track-13-adane-asnake-mamo-adane-asnake-mamo' AND body ~ 'https?://';

-- link in lyrics: የነፍሴ እረፍቷ
UPDATE "Song" SET body = btrim(regexp_replace(body, '[ \t]*https?://\S+', '', 'g'), E' \n'), "youtubeUrl" = 'https://www.youtube.com/watch?v=H_kwRqYbEso' WHERE slug = 'track-14-adane-asnake-mamo-adane-asnake-mamo' AND body ~ 'https?://';

-- link in lyrics: ከሰው ልጆች ሁሉ ይልቅ
UPDATE "Song" SET body = btrim(regexp_replace(body, '[ \t]*https?://\S+', '', 'g'), E' \n') WHERE slug = 'kesew-lejoch-hulu-yeleq-caleb-tesfaye' AND body ~ 'https?://';

-- not a song: Directory/Churches/Canada
DELETE FROM "Song" WHERE slug = 'directorychurchescanada-directory' AND title = 'Directory/Churches/Canada';

DELETE FROM "Album" a WHERE a.title = 'Churches' AND NOT EXISTS (SELECT 1 FROM "Song" s WHERE s."albumId" = a.id) AND EXISTS (SELECT 1 FROM "Artist" ar WHERE ar.id = a."artistId" AND ar."nameLatin" = 'Directory');
DELETE FROM "Artist" ar WHERE ar."nameLatin" = 'Directory' AND NOT EXISTS (SELECT 1 FROM "Song" s WHERE s."artistId" = ar.id) AND NOT EXISTS (SELECT 1 FROM "Album" a WHERE a."artistId" = ar.id);
