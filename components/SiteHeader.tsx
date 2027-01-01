"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { L, t, type Lang } from "@/lib/i18n";

const KEYS = ["home", "news", "squad", "matches", "history", "gallery", "contact"] as const;
const TABS = ["home", "news", "matches", "squad"] as const;
const MORE = ["history", "gallery", "contact"] as const;
const ICONS: Record<string, string> = {
  home: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  news: "M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7.5 9h6M7.5 12.5h6M7.5 16h4",
  matches: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5l3.8 2.8-1.5 4.4H9.7l-1.5-4.4zM12 3v4.5M3.5 10l4.7.3M20.5 10l-4.7.3M7 19l2.7-4.3M17 19l-2.7-4.3",
  squad: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.6-3.5 3.2-5.5 6.5-5.5s5.9 2 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.8c1.9.8 3.1 2.6 3.5 5.2",
  more: "M5 12h.01M12 12h.01M19 12h.01",
};
const PATHS: Record<(typeof KEYS)[number], string> = { home: "/", news: "/news", squad: "/squad", matches: "/matches", history: "/history", gallery: "/gallery", contact: "/contact" };

export default function SiteHeader({ lang }: { lang: Lang }) {
  const d = t(lang);
  const full = usePathname() || "/";
  const [open, setOpen] = useState(false);
  // Path without the /en prefix, used for "active" state and for the language switch.
  const path = lang === "en" ? full.replace(/^\/en(?=\/|$)/, "") || "/" : full;
  const active = (p: string) => (p === "/" ? path === "/" : path.startsWith(p));
  const [more, setMore] = useState(false);
  const moreActive = MORE.some((k) => active(PATHS[k]));
  const other: Lang = lang === "ka" ? "en" : "ka";

  // Close the phone menu after navigating.
  useEffect(() => {
    setOpen(false);
    setMore(false);
  }, [full]);

  return (
    <header className="site-header">
      <div className="inner">
        <Link href={L(lang, "/")} className="brand">
          <img src="/logo.png" alt={d.clubFull} width={52} height={52} />
          <span>
            <span className="brand-name">{d.clubFull}</span>
            <span className="brand-sub">{d.clubSub}</span>
          </span>
        </Link>
        <div className="header-tools">
          <a href={L(other, path)} className="lang-switch" hrefLang={other} aria-label={d.switchLabel}>
            <span className="lang-short">{lang === "ka" ? "EN" : "ქარ"}</span>
            <span className="lang-long">{d.switchTo}</span>
          </a>
          <button
            type="button"
            className="menu-btn"
            aria-expanded={open}
            aria-controls="site-nav"
            aria-label={lang === "ka" ? (open ? "მენიუს დახურვა" : "მენიუ") : open ? "Close menu" : "Menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
        <nav id="site-nav" className={`nav${open ? " open" : ""}`} aria-label={d.mainMenu}>
          {KEYS.map((k) => (
            <Link key={k} href={L(lang, PATHS[k])} aria-current={active(PATHS[k]) ? "page" : undefined}>
              {d.nav[k]}
            </Link>
          ))}
        </nav>
      </div>
      {more && <button type="button" className="tabbar-scrim" aria-label={lang === "ka" ? "დახურვა" : "Close"} onClick={() => setMore(false)} />}
      <nav className="tabbar" aria-label={d.mainMenu}>
        {more && (
          <div className="tabbar-sheet">
            {MORE.map((k) => (
              <Link key={k} href={L(lang, PATHS[k])} aria-current={active(PATHS[k]) ? "page" : undefined}>
                {d.nav[k]}
              </Link>
            ))}
          </div>
        )}
        {TABS.map((k) => (
          <Link key={k} href={L(lang, PATHS[k])} className="tab" aria-current={active(PATHS[k]) ? "page" : undefined}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[k]} /></svg>
            <span>{d.nav[k]}</span>
          </Link>
        ))}
        <button type="button" className="tab" aria-expanded={more} aria-current={moreActive ? "page" : undefined} onClick={() => setMore((m) => !m)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d={ICONS.more} /></svg>
          <span>{lang === "ka" ? "მეტი" : "More"}</span>
        </button>
      </nav>
    </header>
  );
}
