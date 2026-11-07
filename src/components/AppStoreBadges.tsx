"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { EVENTS } from "@lyriqa/core";
import { track } from "@/lib/analytics";
import { enabledStores, storeUrl, type Placement, type Store } from "@/lib/app-store";

const BADGE: Record<Store, { src: string; w: number; h: number }> = {
  ios: { src: "/app-store/badge-en.svg", w: 120, h: 40 },
  android: { src: "/app-store/google-play-en.png", w: 103, h: 40 },
};

/** Official store badges for every enabled store, sized to a 40px row.
 *  `scale` enlarges them for hero placements. */
export function AppStoreBadges({
  placement,
  scale = 1,
  className = "",
}: {
  placement: Exclude<Placement, "get">;
  scale?: number;
  className?: string;
}) {
  const t = useTranslations("app");
  return (
    <div className={`flex flex-wrap items-center gap-3 ${className}`}>
      {enabledStores().map((store) => {
        const b = BADGE[store];
        return (
          <a
            key={store}
            href={storeUrl(store, placement)}
            target="_blank"
            rel="noopener"
            onClick={() => track(EVENTS.appStoreClicked, { store, placement })}
            className="inline-block transition-opacity hover:opacity-80"
          >
            <Image
              src={b.src}
              alt={t(store === "ios" ? "badgeIos" : "badgeAndroid")}
              width={Math.round(b.w * scale)}
              height={Math.round(b.h * scale)}
              unoptimized
            />
          </a>
        );
      })}
    </div>
  );
}
