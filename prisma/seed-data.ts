// Sample catalog for development/demo. All lyric bodies are ORIGINAL
// hymn-style placeholder texts written for this project — they are not
// copies of real recorded mezmur lyrics. Artist and choir names are invented
// (nature words, not people) and do not refer to real singers or choirs.
// Real content arrives through the contribution flow.

type SeedSong = {
  slug: string;
  title: string;
  titleLatin: string;
  body: string;
  language: "AM" | "TI" | "OM";
  trackNo?: number;
  durationSec?: number;
  youtubeUrl?: string;
  categories: string[];
};

type SeedAlbum = {
  slug: string;
  title: string;
  titleLatin?: string;
  year?: number;
  songs: SeedSong[];
};

type SeedArtist = {
  slug: string;
  name: string;
  nameLatin: string;
  type: "SINGER" | "CHOIR";
  bio?: string;
  albums: SeedAlbum[];
  looseSongs?: SeedSong[];
};

export const LANGUAGES = [
  { code: "am", name: "አማርኛ", nameLatin: "Amharic", approved: true, builtin: true },
  { code: "ti", name: "ትግርኛ", nameLatin: "Tigrinya", approved: true, builtin: true },
  { code: "om", name: "Afaan Oromoo", nameLatin: "Afaan Oromoo", approved: true, builtin: true },
];

export const CATEGORIES = [
  { slug: "misgana", name: "ምስጋና", nameLatin: "Praise" },
  { slug: "nisiha", name: "የንስሐ", nameLatin: "Repentance" },
  { slug: "gena", name: "የገና", nameLatin: "Christmas" },
  { slug: "tinsae", name: "የትንሳኤ", nameLatin: "Easter" },
  { slug: "lijoch", name: "የልጆች", nameLatin: "Children" },
  { slug: "gabicha", name: "የጋብቻ", nameLatin: "Wedding" },
  { slug: "tesfa", name: "የተስፋ", nameLatin: "Hope" },
  { slug: "amelko", name: "አምልኮ", nameLatin: "Worship" },
];

export const CATEGORY_GROUPS = [
  { slug: "theme", name: "ገጽታ", nameLatin: "Theme", singleChoice: false },
  { slug: "scale", name: "ቅኝት", nameLatin: "Scale", singleChoice: true },
  { slug: "rhythm", name: "ምት", nameLatin: "Rhythm", singleChoice: true },
  { slug: "genre", name: "ዘውግ", nameLatin: "Genre", singleChoice: false },
];

export const ARTISTS: SeedArtist[] = [
  {
    slug: "nigat-terara",
    name: "ንጋት ተራራ",
    nameLatin: "Nigat Terara",
    type: "SINGER",
    bio: "ዘማሪ ንጋት ተራራ ከ1998 ጀምሮ በምስጋናና በአምልኮ መዝሙሮች የሚታወቅ ዘማሪ ነው።",
    albums: [
      {
        slug: "misgana-new",
        title: "ምስጋና ነው",
        titleLatin: "Misgana New",
        year: 2021,
        songs: [
          {
            slug: "misgana-new-title",
            title: "ምስጋና ነው",
            titleLatin: "Misgana New",
            language: "AM",
            trackNo: 1,
            durationSec: 312,
            youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            categories: ["misgana"],
            body: `በማለዳ ስነሳ ስምህን አከብራለሁ
የሰጠኸኝን ሁሉ እቆጥራለሁ
ያለፈውን መንገድ መለስ ብዬ ሳይ
እጅህ ነበር ከእኔ ጋር በየቀኑ ሁሌ

[chorus]
ምስጋና ነው ከልቤ የሚፈስ
ምስጋና ነው ለአንተ የሚደርስ
በጨለማም በብርሃንም ዘመን
ምስጋና ነው መልሴ ዘወትር

ወደፊት የማየው ባይገለጥልኝም
የያዘኝ እጅህን አልለቅም
ስለ ትናንት ታምነሃልና
ለነገም በአንተ እታመናለሁ

[chorus]
ምስጋና ነው ከልቤ የሚፈስ
ምስጋና ነው ለአንተ የሚደርስ
በጨለማም በብርሃንም ዘመን
ምስጋና ነው መልሴ ዘወትር`,
          },
          {
            slug: "atlelegnm",
            title: "አትለየኝም",
            titleLatin: "Atleyegnim",
            language: "AM",
            trackNo: 2,
            durationSec: 285,
            categories: ["tesfa"],
            body: `ባሕሩ ቢናወጥ ማዕበል ቢነሳ
መርከቤ ባትሰምጥ አንተ አለህና
በፍርሃት ሌሊት ድምጽህን እሰማለሁ
ጸጥ በል የሚለውን ቃልህን አምናለሁ

[chorus]
አትለየኝም ብለሃል
ቃልህ አይታጠፍም
እስከ ዓለም ፍጻሜ
ከእኔ ጋር ነህ አንተ

መንገዱ ቢረዝም ተራራው ቢከብድ
የምደገፍበት ክንድህ አለልኝ
የጀመርከውን ሥራ ትፈጽማለህ
እስከ መጨረሻው ታደርሰኛለህ

[chorus]
አትለየኝም ብለሃል
ቃልህ አይታጠፍም
እስከ ዓለም ፍጻሜ
ከእኔ ጋር ነህ አንተ`,
          },
          {
            slug: "yemihret-bahir",
            title: "የምሕረት ባሕር",
            titleLatin: "Yemihret Bahir",
            language: "AM",
            trackNo: 3,
            durationSec: 330,
            categories: ["nisiha"],
            body: `በበደሌ ብዛት ተሸንፌ ስመጣ
በሩ ክፍት ነበር አልዘጋህብኝም
እንባዬን አይተህ ራራህልኝ
እንደ አባት አቅፈህ ተቀበልከኝ

[chorus]
የምሕረት ባሕር ነህ ጥልቅ የሆነ
ኃጢአቴን የሚውጥ የማይመለስ
ወደ አንተ የመጣ ባዶ አይመለስም
የምሕረት ባሕር ነህ ለዘላለም

ያለፈው ትናንቴ አይከሰኝም
በደምህ ታጥቤ ነጽቻለሁና
አዲስ ፍጥረት ነኝ ብለህ ጠራኸኝ
በአዲስ መንገድ ላይ አቆምከኝ

[chorus]
የምሕረት ባሕር ነህ ጥልቅ የሆነ
ኃጢአቴን የሚውጥ የማይመለስ
ወደ አንተ የመጣ ባዶ አይመለስም
የምሕረት ባሕር ነህ ለዘላለም`,
          },
          {
            slug: "besimih-tamenku",
            title: "በስምህ ታመንኩ",
            titleLatin: "Besimih Tamenku",
            language: "AM",
            trackNo: 4,
            durationSec: 298,
            categories: ["amelko"],
            body: `ከስምህ በቀር ሌላ መሸሸጊያ
በምድር ላይ አላገኘሁም
ጠንካራ ግንብ ነው ስምህ ለእኔ
የሮጠ ወደ እርሱ ይድናል

[chorus]
በስምህ ታመንኩ አልፍርም
በስምህ ተጠጋሁ አልናወጥም
ኢየሱስ ኢየሱስ ድንቅ ስም
ከስሞች ሁሉ በላይ የሆነ

ዓለም ቢያልፍ ሰማይ ቢናድ
ስምህ ጸንቶ ይኖራል
ትውልድ ሁሉ የሚጠራው
ያ ስም የእኔም ተስፋ ነው

[chorus]
በስምህ ታመንኩ አልፍርም
በስምህ ተጠጋሁ አልናወጥም
ኢየሱስ ኢየሱስ ድንቅ ስም
ከስሞች ሁሉ በላይ የሆነ`,
          },
        ],
      },
      {
        slug: "adis-zemen",
        title: "አዲስ ዘመን",
        titleLatin: "Adis Zemen",
        year: 2017,
        songs: [
          {
            slug: "adis-zemen-title",
            title: "አዲስ ዘመን",
            titleLatin: "Adis Zemen",
            language: "AM",
            trackNo: 1,
            durationSec: 275,
            categories: ["tesfa"],
            body: `ያለፈው አለፈ አዲስ ተጀመረ
ጨለማው ተገፍፎ ብርሃን ፈነጠቀ
ያዘንኩበት ሌሊት ተፈጸመና
የደስታ ማለዳ መጣልኝ እነሆ

[chorus]
አዲስ ዘመን ሰጠኸኝ
አዲስ መዝሙር በአፌ
የቀደመው ትዝ አይለኝም
አዲስ ነገር አደረግህልኝ

በምድረ በዳው መንገድ ሠራህ
በበረሃው ወንዝ አፈሰስህ
የደረቀው ሁሉ ለመለመ
የሞተው ተስፋዬ ተነሳ

[chorus]
አዲስ ዘመን ሰጠኸኝ
አዲስ መዝሙር በአፌ
የቀደመው ትዝ አይለኝም
አዲስ ነገር አደረግህልኝ`,
          },
          {
            slug: "silehone-silantie",
            title: "ስለሆነ ስላንተ",
            titleLatin: "Silehone Silante",
            language: "AM",
            trackNo: 2,
            durationSec: 301,
            categories: ["misgana"],
            body: `ማን ነበርኩ እኔ ብትዘክረኝ
ከአፈር ያነሳኸኝ ከጉድጓድ
ስምህን እንድጠራ ማን አበቃኝ
ጸጋህ ነው ይህ ሁሉ ጸጋህ

[chorus]
ስለሆነ ስላንተ እዘምራለሁ
ስለቸርነትህ እመሰክራለሁ
ዘመኔ ሁሉ ቢያልቅ በምስጋና
ውለታህን መቁጠር አልጨርስም

ትናንት የደከመው ዛሬ በረታ
ትናንት ያለቀሰው ዛሬ ዘመረ
ይህ የአንተ ሥራ ነው በሕይወቴ
ድንቅ ነው በዓይኔ ፊት የማየው

[chorus]
ስለሆነ ስላንተ እዘምራለሁ
ስለቸርነትህ እመሰክራለሁ
ዘመኔ ሁሉ ቢያልቅ በምስጋና
ውለታህን መቁጠር አልጨርስም`,
          },
          {
            slug: "efoyta-agegnehu",
            title: "እፎይታ አገኘሁ",
            titleLatin: "Efoyta Agegnehu",
            language: "AM",
            trackNo: 3,
            durationSec: 265,
            categories: ["amelko", "tesfa"],
            body: `የደከመ ነፍሴ ያረፈችበት
ከአንተ ዘንድ ነው እረፍት ያለው
ሸክሜን አራግፌ በፊትህ ቆሜ
ቀንበርህን ተሸከምኩ ልዝብ ነውና

[chorus]
እፎይታ አገኘሁ በአንተ ጥላ ስር
ነፍሴ ታረፈች ከድካሟ ሁሉ
ወደ አንተ መጥቼ ባዶ አልቀረሁም
እፎይታ አገኘሁ እረፍት የሆንከኝ

ዓለም የማይሰጠው ሰላም አለህ
ልብ የሚያሳርፍ ፍቅር አለህ
የጠማው ሁሉ ይምጣ ይጠጣ
የሕይወት ውሃ ምንጭ አንተ ነህና

[chorus]
እፎይታ አገኘሁ በአንተ ጥላ ስር
ነፍሴ ታረፈች ከድካሟ ሁሉ
ወደ አንተ መጥቼ ባዶ አልቀረሁም
እፎይታ አገኘሁ እረፍት የሆንከኝ`,
          },
        ],
      },
    ],
  },
  {
    slug: "tsedey-wenz",
    name: "ጸደይ ወንዝ",
    nameLatin: "Tsedey Wenz",
    type: "SINGER",
    bio: "ዘማሪት ጸደይ ወንዝ በአምልኮ መዝሙሮቿ የምትታወቅ ናት።",
    albums: [
      {
        slug: "eyulign-ruth",
        title: "እዩልኝ",
        titleLatin: "Eyulign",
        year: 2022,
        songs: [
          {
            slug: "eyulign",
            title: "እዩልኝ",
            titleLatin: "Eyulign",
            language: "AM",
            trackNo: 1,
            durationSec: 470,
            youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            categories: ["misgana"],
            body: `የሠራልኝን ሁሉ ልንገራችሁ
የተሸከመኝን ጌታ ላሳያችሁ
ከወደቅሁበት ያነሳኝን
ስሙን ልመስክር ፊቱ ቆሜ

[chorus]
እዩልኝ እዩልኝ ያደረገልኝን
እዩልኝ እዩልኝ የከፈለልኝን
ዋጋ የከፈለ ስለ እኔ ሕይወት
እዩልኝ ጌታዬን አመስግኑልኝ

ሌሊቱ ሲረዝም ብቻዬን ስቀር
እርሱ ነበር ከእኔ ጋር የቆመ
እንባዬን አብሶ ተስፋ የሰጠኝ
ዛሬ በደስታ አቆመኝ እነሆ

[chorus]
እዩልኝ እዩልኝ ያደረገልኝን
እዩልኝ እዩልኝ የከፈለልኝን
ዋጋ የከፈለ ስለ እኔ ሕይወት
እዩልኝ ጌታዬን አመስግኑልኝ`,
          },
          {
            slug: "kidus-kidus",
            title: "ቅዱስ ቅዱስ",
            titleLatin: "Kidus Kidus",
            language: "AM",
            trackNo: 2,
            durationSec: 388,
            categories: ["amelko"],
            body: `በፊትህ ስቆም በመገረም
ክብርህን ሳይ በትሕትና
ከሱራፌል ጋር እጮሃለሁ
ቅዱስ ቅዱስ ቅዱስ እያልኩ

[chorus]
ቅዱስ ቅዱስ የሠራዊት ጌታ
ምድር ሁሉ በክብርህ ተሞላች
ቅዱስ ቅዱስ አንተ ብቻ
የሚመስልህ ማንም የለም

ዙፋንህ ጸንቷል ለዘላለም
መንግሥትህ አያልፍም ድንበር የለውም
ትውልድ ለትውልድ ይሰግድልሃል
ያልተፈጠረ ገና ያመሰግንሃል

[chorus]
ቅዱስ ቅዱስ የሠራዊት ጌታ
ምድር ሁሉ በክብርህ ተሞላች
ቅዱስ ቅዱስ አንተ ብቻ
የሚመስልህ ማንም የለም`,
          },
          {
            slug: "anten-sanay",
            title: "አንተን ሳላይ",
            titleLatin: "Anten Salay",
            language: "AM",
            trackNo: 3,
            durationSec: 352,
            categories: ["amelko"],
            body: `አንተን ሳላይ ቀኔ አይሞላም
ድምጽህን ሳልሰማ ልቤ አያርፍም
እንደ ዋላ ውሃ እንደምትናፍቅ
ነፍሴ አንተን ትጠማለች

[chorus]
ፊትህን አሳየኝ በማለዳ
ቃልህን አሰማኝ በሌሊት
ከአንተ ጋር መሆን ይበልጣል
ከሺህ ቀን በሌላ ስፍራ

ያማረ ነገር በምድር ቢኖር
ካንተ ውጭ ምን አለኝ በሰማይ
ሥጋዬ ቢያልቅ ልቤ ቢደክም
አንተ የልቤ ጽናት ነህ

[chorus]
ፊትህን አሳየኝ በማለዳ
ቃልህን አሰማኝ በሌሊት
ከአንተ ጋር መሆን ይበልጣል
ከሺህ ቀን በሌላ ስፍራ`,
          },
        ],
      },
    ],
  },
  {
    slug: "weyra-zaf-choir",
    name: "የወይራ ዛፍ መዘምራን",
    nameLatin: "Weyra Zaf Choir",
    type: "CHOIR",
    bio: "ከ1985 ጀምሮ የሚያገለግል የቤተ ክርስቲያን መዘምራን ቡድን።",
    albums: [
      {
        slug: "tinsae-hiwot",
        title: "ትንሳኤ ሕይወት",
        titleLatin: "Tinsae Hiwot",
        year: 2019,
        songs: [
          {
            slug: "tenesto-al",
            title: "ተነስቷል",
            titleLatin: "Tenestoal",
            language: "AM",
            trackNo: 1,
            durationSec: 340,
            youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            categories: ["tinsae"],
            body: `መቃብሩ ባዶ ነው ድንጋዩ ተንከባሏል
ሞት አልያዘውም ጌታ ተነስቷል
የዘላለም ሕይወት ተገለጠ ዛሬ
ለሰው ልጆች ሁሉ ተስፋ ታደሰ

[chorus]
ተነስቷል ተነስቷል ጌታ ተነስቷል
ሞትን ድል ነስቶ ተነስቷል
ሃሌ ሉያ ዘምሩ ለስሙ
ተነስቷል ጌታችን በክብር

የሞት መውጊያ ሆይ ወዴት አለህ
የሲኦል ድል ሆይ ተሻረ ኃይልህ
ክርስቶስ ተነስቷልና በሞቱ
ሕይወት ፈሰሰ ለዓለም ሁሉ

[chorus]
ተነስቷል ተነስቷል ጌታ ተነስቷል
ሞትን ድል ነስቶ ተነስቷል
ሃሌ ሉያ ዘምሩ ለስሙ
ተነስቷል ጌታችን በክብር`,
          },
          {
            slug: "bego-sew",
            title: "በጎ ሰው",
            titleLatin: "Bego Sew",
            language: "AM",
            trackNo: 2,
            durationSec: 290,
            categories: ["misgana"],
            body: `በጎ ሰው ከልቡ መዝገብ
በጎ ነገርን ያወጣል
የጌታን ቸርነት የቀመሰ
ለወንድሙ ይራራል

[chorus]
እንዋደድ እንደ ቃሉ
እንተዛዘን በፍቅር
ዓለም እንዲያውቀን በዚህ
የክርስቶስ ደቀ መዛሙርት

ፍቅር ታጋሽ ነው ቸርም ነው
አይቀናም አይታበይም
ሁሉን ያምናል ሁሉን ተስፋ ያደርጋል
ፍቅር ለዘላለም አይወድቅም

[chorus]
እንዋደድ እንደ ቃሉ
እንተዛዘን በፍቅር
ዓለም እንዲያውቀን በዚህ
የክርስቶስ ደቀ መዛሙርት`,
          },
          {
            slug: "gena-berhan",
            title: "የገና ብርሃን",
            titleLatin: "Yegena Berhan",
            language: "AM",
            trackNo: 3,
            durationSec: 315,
            categories: ["gena"],
            body: `በቤተልሔም ሌሊት ኮከብ በራ
ለእረኞች ተነገረ ታላቅ ዜና
አዳኝ ተወልዷል ዛሬ ለእናንተ
ክርስቶስ ጌታ በዳዊት ከተማ

[chorus]
ስብሐት ለእግዚአብሔር በአርያም
ሰላም በምድር ለሰው ልጆች
የገና ብርሃን ፈንጥቋል ዛሬ
እንሂድ እንስገድ ለተወለደው

ሰማይ ምድርን የፈጠረ ቃል
በግርግም ተኛ በትሕትና
ክብሩን ትቶ ወደ እኛ ወረደ
ፍቅር እንዲህ ነው የሚገለጠው

[chorus]
ስብሐት ለእግዚአብሔር በአርያም
ሰላም በምድር ለሰው ልጆች
የገና ብርሃን ፈንጥቋል ዛሬ
እንሂድ እንስገድ ለተወለደው`,
          },
          {
            slug: "simut-lijoch",
            title: "ስሙት ልጆች",
            titleLatin: "Simut Lijoch",
            language: "AM",
            trackNo: 4,
            durationSec: 220,
            categories: ["lijoch"],
            body: `ትንንሽ እጆች አጨብጭቡ
ትንንሽ እግሮች ዝለሉ
ጌታ ይወደናል እኛን ልጆች
ኑ አብረን እንዘምር

[chorus]
ሃሌ ሉያ ሃሌ ሉያ
ልጆች እንዘምራለን
ሃሌ ሉያ ሃሌ ሉያ
ጌታን እናመሰግናለን

ትንሽ ብንሆንም እንችላለን
ስሙን ማክበር እናውቃለን
እንደ ዳዊት በደስታ
ለጌታ እንዘምራለን

[chorus]
ሃሌ ሉያ ሃሌ ሉያ
ልጆች እንዘምራለን
ሃሌ ሉያ ሃሌ ሉያ
ጌታን እናመሰግናለን`,
          },
        ],
      },
    ],
  },
  {
    slug: "warka-meda",
    name: "ዋርካ ሜዳ",
    nameLatin: "Warka Meda",
    type: "SINGER",
    albums: [
      {
        slug: "qal-kidan",
        title: "ቃል ኪዳን",
        titleLatin: "Qal Kidan",
        year: 2015,
        songs: [
          {
            slug: "qal-kidan-title",
            title: "ቃል ኪዳን",
            titleLatin: "Qal Kidan",
            language: "AM",
            trackNo: 1,
            durationSec: 305,
            categories: ["tesfa"],
            body: `የገባኸው ቃል አይወድቅም
የማለው መሐላ አይለወጥም
ሰማይና ምድር ቢያልፉም
ቃልህ ጸንቶ ይኖራል

[chorus]
ቃል ኪዳንህን አስባለሁ
በተስፋህ ላይ ቆሜአለሁ
አንተ ታማኝ ነህ ለዘላለም
የማትዋሽ አምላክ ነህ

ለአብርሃም የማልከው
እስከ ዛሬ ድረስ ቆሟል
ትውልድ አልፎ ትውልድ ቢመጣ
ምሕረትህ አልተቋረጠም

[chorus]
ቃል ኪዳንህን አስባለሁ
በተስፋህ ላይ ቆሜአለሁ
አንተ ታማኝ ነህ ለዘላለም
የማትዋሽ አምላክ ነህ`,
          },
          {
            slug: "bertana-teba",
            title: "በርታና ጽና",
            titleLatin: "Bertana Tsina",
            language: "AM",
            trackNo: 2,
            durationSec: 280,
            categories: ["tesfa"],
            body: `መንገዱ ቢጠብብ አትፍራ
ጉዞው ቢረዝም አትድከም
ከፊትህ የሚሄድ አለና
የሚያዘጋጅ መንገድህን

[chorus]
በርታና ጽና ይላል ጌታ
አትፍራ አትደንግጥ
በምትሄድበት ሁሉ
ከአንተ ጋር ነኝ ይላል

ኢያሱን ያበረታ አምላክ
ዛሬም ይናገራል
ዮርዳኖስ ይከፈላል
ኢያሪኮ ይፈርሳል

[chorus]
በርታና ጽና ይላል ጌታ
አትፍራ አትደንግጥ
በምትሄድበት ሁሉ
ከአንተ ጋር ነኝ ይላል`,
          },
          {
            slug: "serg-zema",
            title: "የሰርግ ዜማ",
            titleLatin: "Yeserg Zema",
            language: "AM",
            trackNo: 3,
            durationSec: 335,
            categories: ["gabicha"],
            body: `ሁለት ልብ አንድ ሆነ ዛሬ
በጌታ ፊት በቃል ኪዳን
የፈጠራቸው ያገናኛቸው
እርሱ ይባርክ ጎጆአቸውን

[chorus]
እንኳን ደስ አላችሁ እንላለን
በጌታ ስም የተጀመረ
ፍቅራችሁ እንደ ወንዝ ይፍሰስ
ቤታችሁ በበረከት ይሙላ

ሦስት ገመድ በቶሎ አይበጠስም
ጌታ መሐል ያለበት ትዳር
በፈተና ቀን አይናወጥም
በዓለት ላይ ነውና የቆመ

[chorus]
እንኳን ደስ አላችሁ እንላለን
በጌታ ስም የተጀመረ
ፍቅራችሁ እንደ ወንዝ ይፍሰስ
ቤታችሁ በበረከት ይሙላ`,
          },
        ],
      },
    ],
  },
  {
    slug: "adey-korebta",
    name: "አደይ ኮረብታ",
    nameLatin: "Adey Korebta",
    type: "SINGER",
    albums: [
      {
        slug: "silas-new",
        title: "ስላሴ ነው",
        titleLatin: "Silase New",
        year: 2023,
        songs: [
          {
            slug: "yaleh-lene",
            title: "አለህ ለእኔ",
            titleLatin: "Aleh Lene",
            language: "AM",
            trackNo: 1,
            durationSec: 295,
            youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            categories: ["tesfa", "amelko"],
            body: `ሰው ሁሉ ቢተወኝ አንተ አለህ
ጓደኛ ቢርቀኝ አንተ ቅርብ ነህ
እናት አባቴም ቢረሱኝ
አንተ ግን አትረሳኝም

[chorus]
አለህ ለእኔ አለህ ለእኔ
በጨለማዬ ብርሃን የሆንክ
አለህ ለእኔ አለህ ለእኔ
ይህ ይበቃኛል ለዘላለም

ስልክ ባይደወል ደጅ ባይንኳኳ
ብቸኝነት ቢከበኝ ክፉኛ
አንተ ግን በውስጤ ትኖራለህ
ከመተንፈሴ በላይ ቅርብ ነህ

[chorus]
አለህ ለእኔ አለህ ለእኔ
በጨለማዬ ብርሃን የሆንክ
አለህ ለእኔ አለህ ለእኔ
ይህ ይበቃኛል ለዘላለም`,
          },
          {
            slug: "min-emelsalehu",
            title: "ምን እመልሳለሁ",
            titleLatin: "Min Emelsalehu",
            language: "AM",
            trackNo: 2,
            durationSec: 310,
            categories: ["misgana"],
            body: `ስለ ውለታህ ሁሉ ምን እመልሳለሁ
ስለ ቸርነትህ ምን እከፍላለሁ
የማመሰግንበት ቃል አጠረኝ
ልቤ ሞልቶ ፈሰሰ

[chorus]
ሕይወቴን እሰጣለሁ መባ ይሁን
ዘመኔን አበረክታለሁ ላንተ
ይህ ብቻ ነው ያለኝ የምከፍለው
ራሴን ላንተ መስጠት ነው

የድነት ጽዋ አነሳለሁ
ስምህን እጠራለሁ
ስእለቴን እፈጽማለሁ
በሕዝብህ ሁሉ ፊት

[chorus]
ሕይወቴን እሰጣለሁ መባ ይሁን
ዘመኔን አበረክታለሁ ላንተ
ይህ ብቻ ነው ያለኝ የምከፍለው
ራሴን ላንተ መስጠት ነው`,
          },
        ],
      },
    ],
  },
  {
    slug: "tila-sheleko",
    name: "ጥላ ሸለቆ",
    nameLatin: "Tila Sheleko",
    type: "SINGER",
    albums: [
      {
        slug: "nisiha-door",
        title: "የንስሐ በር",
        titleLatin: "Yenisiha Ber",
        year: 2018,
        songs: [
          {
            slug: "temelesku",
            title: "ተመለስኩ",
            titleLatin: "Temelesku",
            language: "AM",
            trackNo: 1,
            durationSec: 342,
            categories: ["nisiha"],
            body: `ርቄ ሄጄ ነበር ከቤትህ ወጥቼ
የራሴን መንገድ መርጬ ተጓዝኩ
ያገኘሁት ግን ባዶነት ነበር
የአሳማ መኖ እንኳ ተከለከልኩ

[chorus]
ተመለስኩ አባቴ ተመለስኩ
ይቅር በለኝ ብዬ መጣሁ
ልጅህ ልባል አይገባኝም
እንደ አንዱ ሞያተኛ ቁጠረኝ

ገና ሩቅ ሳለሁ አየኸኝ
ሮጠህ መጥተህ አቀፍከኝ
ካባ አለበስከኝ ቀለበት አጠለቅህልኝ
የሞተው ልጄ ተገኘ አልክ

[chorus]
ተመለስኩ አባቴ ተመለስኩ
ይቅር በለኝ ብዬ መጣሁ
ልጅህ ልባል አይገባኝም
እንደ አንዱ ሞያተኛ ቁጠረኝ`,
          },
          {
            slug: "atsidabign",
            title: "አጽዳኝ",
            titleLatin: "Atsidagn",
            language: "AM",
            trackNo: 2,
            durationSec: 318,
            categories: ["nisiha"],
            body: `እንደ ቸርነትህ መጠን ማረኝ
እንደ ምሕረትህ ብዛት ደምስስልኝ
መተላለፌን እኔ አውቃለሁ
ኃጢአቴ ሁልጊዜ በፊቴ ነው

[chorus]
አጽዳኝ ከበረዶም ይልቅ ነጭ እሆናለሁ
እጠበኝ ከኃጢአቴ ሁሉ
ንጹሕ ልብ ፍጠርልኝ አምላኬ
የቀና መንፈስ በውስጤ አድስ

ከፊትህ አትጣለኝ
ቅዱስ መንፈስህን አትውሰድብኝ
የደስታህን ስጦታ መልስልኝ
በበጎ ፈቃድህ ደግፈኝ

[chorus]
አጽዳኝ ከበረዶም ይልቅ ነጭ እሆናለሁ
እጠበኝ ከኃጢአቴ ሁሉ
ንጹሕ ልብ ፍጠርልኝ አምላኬ
የቀና መንፈስ በውስጤ አድስ`,
          },
        ],
      },
    ],
  },
  {
    slug: "wegahta-ruba",
    name: "ወጋሕታ ሩባ",
    nameLatin: "Wegahta Ruba",
    type: "SINGER",
    bio: "ብትግርኛ ቋንቋ እትዝምር ዘማሪት።",
    albums: [
      {
        slug: "mogos",
        title: "ሞጎስ",
        titleLatin: "Mogos",
        year: 2020,
        songs: [
          {
            slug: "mogos-title",
            title: "ሞጎስ ንዓኻ",
            titleLatin: "Mogos Neakha",
            language: "TI",
            trackNo: 1,
            durationSec: 325,
            categories: ["misgana"],
            body: `ሞጎስ ንዓኻ ይኹን ጎይታ
ዝገበርካለይ ኩሉ እናረኣኹ
ካብ ጸልማት ናብ ብርሃን ዘውጻእካኒ
ስምካ ክውድስ እየ ኩሉ ግዜ

[chorus]
ሞጎስ ሞጎስ ንዓኻ
ክብሪ ንስምካ ይኹን
ሞጎስ ሞጎስ ንዓኻ
ንዘለኣለም ዓለም

ጽቡቕ ኢኻ ንዓይ ጽቡቕ ኢኻ
ምሕረትካ ኣይውዳእን እዩ
በብንግሆኡ ሓድሽ እዩ
እምነትካ ዓቢ እዩ

[chorus]
ሞጎስ ሞጎስ ንዓኻ
ክብሪ ንስምካ ይኹን
ሞጎስ ሞጎስ ንዓኻ
ንዘለኣለም ዓለም`,
          },
          {
            slug: "ab-tsilalka",
            title: "ኣብ ጽላልካ",
            titleLatin: "Ab Tsilalka",
            language: "TI",
            trackNo: 2,
            durationSec: 298,
            categories: ["tesfa"],
            body: `ኣብ ጽላልካ ክቕመጥ
ኣብ ትሕቲ ኣኽናፍካ ክሕባእ
ካብ ኩሉ ፍርሂ ነጻ ኮይነ
ብሰላም ክድቅስ እየ

[chorus]
ንስኻ መዕቆቢየይ ኢኻ
ጽኑዕ ግምቢ ናተይ
ናባኻ ዝጎየየ
ድሕነት ይረክብ

ለይቲ እንተ መጸ ኣይፈርሕን
መዓልቲ እንተ ጸልመተ ኣይጭነቕን
ንስኻ ምሳይ ኣለኻ
እዚ ይኣኽለኒ እዩ

[chorus]
ንስኻ መዕቆቢየይ ኢኻ
ጽኑዕ ግምቢ ናተይ
ናባኻ ዝጎየየ
ድሕነት ይረክብ`,
          },
          {
            slug: "haleluya-ti",
            title: "ሃሌሉያ",
            titleLatin: "Haleluya",
            language: "TI",
            trackNo: 3,
            durationSec: 275,
            categories: ["amelko"],
            body: `ሃሌሉያ ንጎይታ ዝብል
ልበይ መሊኡ ይፈስስ
ኩሉ ዘለኒ ንዕኡ እዩ
ህይወተይ መዝሙር ይኹን

[chorus]
ሃሌሉያ ሃሌሉያ
ዘምሩ ንስሙ
ሃሌሉያ ሃሌሉያ
ንንጉስ ነገስታት

ሰማያት ክብሩ የዘንትዉ
ምድሪ ግብሪ ኢዱ ተውርይ
ኩሉ ፍጥረት ይወድሶ
ንሱ ፈጣሪ እዩ እሞ

[chorus]
ሃሌሉያ ሃሌሉያ
ዘምሩ ንስሙ
ሃሌሉያ ሃሌሉያ
ንንጉስ ነገስታት`,
          },
          {
            slug: "selam-aleni",
            title: "ሰላም ኣለኒ",
            titleLatin: "Selam Aleni",
            language: "TI",
            trackNo: 4,
            durationSec: 312,
            categories: ["tesfa"],
            body: `ማዕበል እንተ ተላዕለ
ንፋስ እንተ ነፈሰ
ኣብ ውሽጠይ ሰላም ኣለኒ
ዓለም ዘይህቦ ሰላም

[chorus]
ሰላም ኣለኒ ሰላም ኣለኒ
ከም ወሓዚ ፈለግ
ሰላም ኣለኒ ሰላም ኣለኒ
ካብ ጎይታ ዝተዋህበ

ጸገም እንተ በዝሐ
መከራ እንተ ከበደ
ልበይ ኣይሽበርን እዩ
ኣብ ጎይታ ተደጊፉ

[chorus]
ሰላም ኣለኒ ሰላም ኣለኒ
ከም ወሓዚ ፈለግ
ሰላም ኣለኒ ሰላም ኣለኒ
ካብ ጎይታ ዝተዋህበ`,
          },
        ],
      },
    ],
  },
  {
    slug: "bishaan-tulluu",
    name: "ቢሻን ቱሉ",
    nameLatin: "Bishaan Tulluu",
    type: "SINGER",
    bio: "Weellisaa faarfannaa Afaan Oromoo.",
    albums: [
      {
        slug: "galata",
        title: "Galata",
        titleLatin: "Galata",
        year: 2021,
        songs: [
          {
            slug: "galata-title",
            title: "Galata Keeti",
            titleLatin: "Galata Keeti",
            language: "OM",
            trackNo: 1,
            durationSec: 330,
            categories: ["misgana"],
            body: `Waan naaf goote hunda yaadadhee
Maqaa kee galateeffadha
Gaarii dha ati anaaf
Araarri kee bara baraan jiraata

[chorus]
Galata keeti galata keeti
Gooftaa koo siif haa ta'u
Galata keeti galata keeti
Hamma bara baraatti

Dukkana keessaa na baafte
Ifatti na dhaabde
Gadda koo gammachuutti geeddarte
Faarfannaa haaraa afaan kootti keesse

[chorus]
Galata keeti galata keeti
Gooftaa koo siif haa ta'u
Galata keeti galata keeti
Hamma bara baraatti`,
          },
          {
            slug: "ati-gaarii-dha",
            title: "Ati Gaarii Dha",
            titleLatin: "Ati Gaarii Dha",
            language: "OM",
            trackNo: 2,
            durationSec: 295,
            categories: ["amelko"],
            body: `Yeroo hundumaa gaarii dha ati
Jireenya koo keessatti argeera
Harki kee na hin gatne
Jaalalli kee na hin dhiisne

[chorus]
Ati gaarii dha ati gaarii dha
Bara baraan gaarii dha
Ati gaarii dha ati gaarii dha
Gooftaan koo gaarii dha

Karaa koo hunda irratti
Eegumsi kee na wajjin ture
Gaaddisa kee jalatti
Nagaan jiraadheera

[chorus]
Ati gaarii dha ati gaarii dha
Bara baraan gaarii dha
Ati gaarii dha ati gaarii dha
Gooftaan koo gaarii dha`,
          },
          {
            slug: "abdii-koo",
            title: "Abdii Koo",
            titleLatin: "Abdii Koo",
            language: "OM",
            trackNo: 3,
            durationSec: 308,
            categories: ["tesfa"],
            body: `Abdiin koo si'i Gooftaa
Kan biraa hin qabu
Yeroo rakkinaa gargaarsi koo
Si duwwaa dha

[chorus]
Abdii koo abdii koo
Kataba jireenya koo
Sirra dhaabbadheera
Hin sochoofamu

Guyyaan haa dukkanaa'u
Halkan haa dheeratu
Barii barraaqni ni dhufa
Ifni kee ni baha

[chorus]
Abdii koo abdii koo
Kataba jireenya koo
Sirra dhaabbadheera
Hin sochoofamu`,
          },
          {
            slug: "kadhannaa",
            title: "Kadhannaa Koo Dhagahi",
            titleLatin: "Kadhannaa Koo Dhagahi",
            language: "OM",
            trackNo: 4,
            durationSec: 285,
            categories: ["nisiha"],
            body: `Kadhannaa koo dhagahi Gooftaa
Sagalee koo gara kee ol fudhadhu
Cubbuu koo irraa na qulqulleessi
Garaa qulqulluu na keessatti uumi

[chorus]
Na dhagahi na dhagahi
Gooftaa araara qabeessa
Na dhagahi na dhagahi
Abbaa koo samii irraa

Akka araara keetiitti
Yakka koo haqi
Fuula kee duraa na hin balleessin
Hafuura kee na irraa hin fudhatin

[chorus]
Na dhagahi na dhagahi
Gooftaa araara qabeessa
Na dhagahi na dhagahi
Abbaa koo samii irraa`,
          },
        ],
      },
    ],
  },
  {
    slug: "minch-dar-choir",
    name: "የምንጭ ዳር መዘምራን",
    nameLatin: "Minch Dar Choir",
    type: "CHOIR",
    albums: [
      {
        slug: "yezemen-mezmur",
        title: "የዘመን መዝሙር",
        titleLatin: "Yezemen Mezmur",
        year: 2016,
        songs: [
          {
            slug: "enamesginalen",
            title: "እናመሰግናለን",
            titleLatin: "Enamesginalen",
            language: "AM",
            trackNo: 1,
            durationSec: 355,
            categories: ["misgana"],
            body: `ስለ ዘመኑ ሁሉ ስለ ጸጋው
ስለ ጠበቀን በክንፉ ስር
አንድም ቀን ሳይለየን ስላኖረን
በአንድ ድምጽ እናመሰግናለን

[chorus]
እናመሰግናለን እናመሰግናለን
ለታመነው አምላክ
እናመሰግናለን እናመሰግናለን
ውለታው ብዙ ነውና

ያለፈው ዓመት ምስክር ነው
የእጁን ሥራ አይተናል
የሚመጣውም በእጁ ነው
በእምነት እንቀበላለን

[chorus]
እናመሰግናለን እናመሰግናለን
ለታመነው አምላክ
እናመሰግናለን እናመሰግናለን
ውለታው ብዙ ነውና`,
          },
          {
            slug: "andinet",
            title: "አንድነት",
            titleLatin: "Andinet",
            language: "AM",
            trackNo: 2,
            durationSec: 300,
            categories: ["amelko"],
            body: `ወንድሞች በአንድነት ሲቀመጡ
እነሆ መልካም ነው እነሆ ያማረ ነው
እንደ አሮን ራስ ላይ እንደሚወርድ ዘይት
በረከት ይፈስሳል በአንድነት ላይ

[chorus]
አንድ እንሁን አንድ እንሁን
ጌታ እንደ ጸለየው
አንድ እንሁን አንድ እንሁን
ዓለም እንዲያምን

ልዩነት ቢኖረን አንከፋፈልም
አንድ አካል ነን በክርስቶስ
እያንዳንዳችን ብልቶች ነን
እርስ በእርስ እንተሳሰብ

[chorus]
አንድ እንሁን አንድ እንሁን
ጌታ እንደ ጸለየው
አንድ እንሁን አንድ እንሁን
ዓለም እንዲያምን`,
          },
        ],
      },
    ],
  },
  {
    slug: "teza-hayk",
    name: "ጤዛ ሐይቅ",
    nameLatin: "Teza Hayk",
    type: "SINGER",
    albums: [
      {
        slug: "lene-beka",
        title: "ለእኔ በቃ",
        titleLatin: "Lene Beka",
        year: 2024,
        songs: [
          {
            slug: "lene-beka-title",
            title: "ለእኔ በቃ",
            titleLatin: "Lene Beka",
            language: "AM",
            trackNo: 1,
            durationSec: 290,
            youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            categories: ["amelko", "tesfa"],
            body: `ዓለም የሚሮጠው ወደ ብዙ ነገር
እኔ ግን አንድ አገኘሁ የሚበቃኝ
ብር ወርቅ ቢያልፍ ዝና ቢጠፋ
አንተ ለእኔ በቃኸኝ

[chorus]
ለእኔ በቃ ጸጋህ ለእኔ በቃ
በድካሜ የሚፈጸም ኃይልህ
ለእኔ በቃ ፍቅርህ ለእኔ በቃ
ከዚህ በላይ ምን እሻለሁ

ሲያንሰኝ አይቼ አላማርርም
ሲተርፈኝ አይቼ አልታበይም
በሁሉ ረክቼ መኖርን ተምሬ
በአንተ ብቻ ደስ ይለኛል

[chorus]
ለእኔ በቃ ጸጋህ ለእኔ በቃ
በድካሜ የሚፈጸም ኃይልህ
ለእኔ በቃ ፍቅርህ ለእኔ በቃ
ከዚህ በላይ ምን እሻለሁ`,
          },
          {
            slug: "yefiker-amlak",
            title: "የፍቅር አምላክ",
            titleLatin: "Yefiker Amlak",
            language: "AM",
            trackNo: 2,
            durationSec: 325,
            categories: ["amelko"],
            body: `ፍቅርህን ልለካ ብሞክር
ስፋቱ ከአድማስ ይረዝማል
ጥልቀቱን ልመረምር ብል
ከባሕር በታች ይወርዳል

[chorus]
የፍቅር አምላክ ነህ አንተ
ፍቅርህ አይለካም
የፍቅር አምላክ ነህ አንተ
ፍቅርህ አያልቅም

ገና ኃጢአተኛ ሳለሁ
ስለ እኔ ሞተልኝ
ከዚህ የሚበልጥ ፍቅር
ማንም የለውም

[chorus]
የፍቅር አምላክ ነህ አንተ
ፍቅርህ አይለካም
የፍቅር አምላክ ነህ አንተ
ፍቅርህ አያልቅም`,
          },
          {
            slug: "gena-lijoch",
            title: "የገና ደስታ",
            titleLatin: "Yegena Desta",
            language: "AM",
            trackNo: 3,
            durationSec: 245,
            categories: ["gena", "lijoch"],
            body: `ገና ገና የገና በዓል
ደስ ይበለን ሁላችን
ጌታ ተወልዷልና
በቤተልሔም ከተማ

[chorus]
እንዘምራለን እንደሰታለን
የገና በዓል ደርሷል
አዳኝ ተወልዷልና
ደስታችን ሞልቷል

እረኞች በሜዳ ሳሉ
መልአክ ተገለጠላቸው
ታላቅ ደስታ ነገራቸው
ክርስቶስ መወለዱን

[chorus]
እንዘምራለን እንደሰታለን
የገና በዓል ደርሷል
አዳኝ ተወልዷልና
ደስታችን ሞልቷል`,
          },
        ],
      },
    ],
  },
  {
    slug: "demena-gara",
    name: "ደመና ጋራ",
    nameLatin: "Demena Gara",
    type: "SINGER",
    albums: [],
    looseSongs: [
      {
        slug: "yachin-ken",
        title: "ያችን ቀን",
        titleLatin: "Yachin Ken",
        language: "AM",
        durationSec: 360,
        categories: ["tesfa"],
        body: `ያችን ቀን ሳስባት ልቤ ይዘላል
ፊትህን የማይበት ያች ዕለት
እንባ የሌለባት ሞት የማይደርስባት
የዘላለም ጧት ስትነጋ

[chorus]
እመጣለሁ ብለሃል ትመጣለህ
ቃልህ እውነት ነውና
በደመና ላይ በክብር ስትገለጥ
ዓይኔ ያንተን ፊት ያያል

እስከዚያች ቀን ድረስ እታገሳለሁ
ሥራህን እሠራለሁ
መብራቴን አብርቼ እጠብቃለሁ
ሙሽራው እስኪመጣ

[chorus]
እመጣለሁ ብለሃል ትመጣለህ
ቃልህ እውነት ነውና
በደመና ላይ በክብር ስትገለጥ
ዓይኔ ያንተን ፊት ያያል`,
      },
      {
        slug: "tew-ateleyegn",
        title: "ጤው አትለየኝ",
        titleLatin: "Tew Atileyegn",
        language: "AM",
        durationSec: 330,
        categories: ["amelko", "nisiha"],
        body: `ካንተ ተለይቼ የት እሄዳለሁ
ከመንፈስህስ ወዴት እሸሻለሁ
ሰማይ ብወጣ አንተ አለህ
ሲኦል ብወርድ እዚያም ትገኛለህ

[chorus]
ጤው አትለየኝ ከጎኔ
ብርሃንህን አታጥፋብኝ
ያለ አንተ መኖር አልችልም
ሕይወቴ አንተ ነህና

በንጋት ክንፍ ብበር
በባሕር ዳር ብቀመጥ
በዚያም እጅህ ትመራኛለች
ቀኝህም ትይዘኛለች

[chorus]
ጤው አትለየኝ ከጎኔ
ብርሃንህን አታጥፋብኝ
ያለ አንተ መኖር አልችልም
ሕይወቴ አንተ ነህና`,
      },
    ],
  },
];
