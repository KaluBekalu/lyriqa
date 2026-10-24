import { renderOg, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og";
import { SITE_TAGLINE } from "@/lib/site";

export const alt = "Lyriqa — mezmur lyrics library";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOg({
    title: SITE_TAGLINE,
    titleLatin: "Mezmur lyrics library",
    subtitle: "Amharic · Tigrinya · Afaan Oromoo",
  });
}
