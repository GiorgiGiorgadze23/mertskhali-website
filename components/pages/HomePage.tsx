import Link from "next/link";
import NewsCard, { BrandCover, newsExcerpt, newsTitle } from "@/components/NewsCard";
import LeagueTable from "@/components/LeagueTable";
import ShareFb from "@/components/ShareFb";
import { getLatestVideo, getMatches, getNews, getStandings, isUs, ourMatches, outcome } from "@/lib/data";
import { SITE } from "@/lib/site";
import { importInboxInBackground, refreshIfStale } from "@/lib/autosync";
import { CONTACT } from "@/lib/club";
import { goalLines } from "@/lib/goals";
import { CATEGORIES, type Match, type News } from "@/lib/types";
import { categoryName, dateLabel, formatDate, L, placeName, roundName, t, teamName, type Lang } from "@/lib/i18n";

const HONOURS = {
  ka: [
    ["1987", "საქართველოს ჩემპიონი"],
    ["1982", "საქართველოს თასი"],
    ["1956", "„კოლმეურნის“ თასი"],
    ["4", "სეზონი უმაღლეს ლიგაში"],
  ],
  en: [
    ["1987", "Georgian champions"],
    ["1982", "Georgian Cup"],
    ["1956", "Kolmeurne Cup"],
    ["4", "Seasons in the top flight"],
  ],
} as const;

const scoreOf = (title: string) => title.match(/(\d{1,2})\s*[:–-]\s*(\d{1,2})/)?.slice(1, 3).join(":") ?? null;

function ResultCard({ m, lang }: { m: Match; lang: Lang }) {
  const d = t(lang);
  const o = outcome(m);
  return (
    <Link href={L(lang, `/matches/${m.id}`)} className="hs-cell hs-result">
      <span className="hs-meta">
        {roundName(lang, m.round)} · {dateLabel(lang, m.date_label)}
      </span>
      {([
        [m.home, m.home_score],
        [m.away, m.away_score],
      ] as const).map(([team, goals]) => (
        <span key={team} className={`hs-line${isUs(team) ? " us" : ""}`}>
          <span>{teamName(lang, team)}</span>
          <b>{goals}</b>
        </span>
      ))}
      {o && <span className={`tag ${o}`}>{d.outcome[o]}</span>}
    </Link>
  );
}

function LeadCard({ n, lang }: { n: News; lang: Lang }) {
  return (
    <Link href={L(lang, `/news/${n.slug}`)} className="h-lead">
      {n.image_url ? <img src={n.image_url} alt="" /> : <BrandCover label={t(lang).clubShort} className="h-lead-cover" />}
      <span className="h-lead-body">
        <span className="h-cat">
          {categoryName(lang, n.category)} · {formatDate(lang, n.published_at)}
        </span>
        <b>{newsTitle(lang, n)}</b>
        {newsExcerpt(lang, n) && <span className="h-lead-ex">{newsExcerpt(lang, n)}</span>}
      </span>
    </Link>
  );
}

function TextCard({ n, lang }: { n: News; lang: Lang }) {
  const s = scoreOf(newsTitle(lang, n));
  return (
    <Link href={L(lang, `/news/${n.slug}`)} className="h-text">
      <span className="h-badge" aria-hidden="true">{s ?? <img src="/logo.png" alt="" />}</span>
      <span className="h-text-body">
        <span className="h-cat">
          {categoryName(lang, n.category)} · {formatDate(lang, n.published_at)}
        </span>
        <b>{newsTitle(lang, n)}</b>
      </span>
    </Link>
  );
}

export default async function HomePage({ lang }: { lang: Lang }) {
  const d = t(lang);
  const [{ items: news }, standings, matches, video, { items: academy }] = await Promise.all([
    getNews({ limit: 6, featuredFirst: true }),
    getStandings(),
    getMatches(),
    getLatestVideo().catch(() => null),
    getNews({ limit: 6, category: "აკადემია" }),
  ]);
  refreshIfStale(standings);
  importInboxInBackground();
  const { upcoming, results } = ourMatches(matches);
  const next = upcoming[0];
  const us = standings.find((s) => isUs(s.team));
  const ourIdx = standings.findIndex((s) => isUs(s.team));
  const start = Math.max(0, Math.min(ourIdx - 2, standings.length - 5));
  const around = standings.slice(start, start + 5);
  const seasonOver = !next && results.length > 0;
  const bestWin = results
    .filter((m) => outcome(m) === "win")
    .sort((a, b) => Math.abs((b.home_score ?? 0) - (b.away_score ?? 0)) - Math.abs((a.home_score ?? 0) - (a.away_score ?? 0)))[0];

  const [lead, ...rest] = news;
  const photoCards = rest.slice(0, 2);
  const textCards = rest.slice(2, 5);
  const academyImg = academy.find((n) => n.image_url)?.image_url ?? "/stadium.jpg";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SportsTeam",
    name: "სკ მერცხალი 1925",
    alternateName: ["ოზურგეთის მერცხალი", "მერცხალი ოზურგეთი", "FC Mertskhali 1925", "Mertskhali Ozurgeti", "FC Mertskhali"],
    sport: "Soccer",
    foundingDate: "1925",
    url: lang === "en" ? `${SITE}/en` : SITE,
    logo: `${SITE}/logo-512.png`,
    image: `${SITE}/stadium.jpg`,
    email: CONTACT.email,
    sameAs: [CONTACT.facebook],
    location: {
      "@type": "StadiumOrArena",
      name: "კოტე გოგატაძის სახელობის სტადიონი",
      address: { "@type": "PostalAddress", addressLocality: "ოზურგეთი", addressRegion: "გურია", addressCountry: "GE" },
    },
    memberOf: { "@type": "SportsOrganization", name: "ლიგა 4", url: "https://liga.gff.ge" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="h-hero">
        <img src="/stadium.jpg" alt="" className="h-hero-img" />
        <div className="container h-hero-inner">
          <span className="eyebrow">{lang === "ka" ? "ლიგა 4 · ოზურგეთი, გურია" : "Liga 4 · Ozurgeti, Guria"}</span>
          <h1>{d.heroTitle}</h1>
          <p>{d.heroText}</p>
          <div className="h-actions">
            <Link href={L(lang, "/matches")} className="btn btn-primary">{lang === "ka" ? "მატჩები და ცხრილი" : "Fixtures & table"}</Link>
            <Link href={L(lang, "/history")} className="btn btn-outline">{lang === "ka" ? "კლუბის ისტორია" : "Club history"}</Link>
          </div>
        </div>
      </section>

      <section className="container h-strip-wrap" aria-label={d.nav.matches}>
        <div className="h-strip">
          {next ? (
            <Link href={L(lang, `/matches/${next.id}`)} className="hs-cell hs-lead">
              <span className="hs-eyebrow">{d.nextMatch}</span>
              <b className="hs-vs">
                {teamName(lang, next.home)} <i>–</i> {teamName(lang, next.away)}
              </b>
              <span className="hs-sub">
                {dateLabel(lang, next.date_label)} · {next.kickoff} · {roundName(lang, next.round)}
                {next.venue ? ` · ${placeName(lang, next.venue)}` : ""}
              </span>
            </Link>
          ) : (
            <div className="hs-cell hs-lead">
              <span className="hs-eyebrow">
                {d.league} · {d.season}
              </span>
              <b className="hs-title">{seasonOver ? (lang === "ka" ? "სეზონი დასრულდა" : "Season finished") : d.season}</b>
              {us && (
                <span className="hs-big">
                  {us.pos}
                  <small>
                    {lang === "ka" ? ` ადგილი · ${us.points} ქულა` : ` place · ${us.points} pts`}
                  </small>
                </span>
              )}
            </div>
          )}
          {results.slice(0, 4).map((m) => (
            <ResultCard key={m.id} m={m} lang={lang} />
          ))}
        </div>
      </section>

      <section className="container h-news">
        <div className="h-head">
          <h2 className="h2">{lang === "ka" ? "სიახლეები" : "News"}</h2>
          <nav aria-label={d.categories} className="h-chips">
            <Link href={L(lang, "/news")} className="chip on">{d.all}</Link>
            {CATEGORIES.map((c) => (
              <Link key={c} href={`${L(lang, "/news")}?cat=${encodeURIComponent(c)}`} className="chip">
                {categoryName(lang, c)}
              </Link>
            ))}
          </nav>
        </div>
        {lead ? (
          <>
            <div className="h-grid">
              <LeadCard n={lead} lang={lang} />
              {photoCards.map((n) => (
                <NewsCard key={n.id} n={n} lang={lang} />
              ))}
            </div>
            {textCards.length > 0 && (
              <div className="h-texts">
                {textCards.map((n) => (
                  <TextCard key={n.id} n={n} lang={lang} />
                ))}
              </div>
            )}
            <Link href={L(lang, "/news")} className="link-strong h-all">{d.allNews} →</Link>
          </>
        ) : (
          <p className="muted">{d.newsSoon}</p>
        )}
      </section>

      {video && (
        <section className="container h-video">
          <h2 className="h2">{lang === "ka" ? "ვიდეო" : "Video"}</h2>
          <article className="lead-video card">
            {video.match?.played && (
              <div className="lead-video-body lv-top">
                <div className="lv-head">
                  <span className="cat">{lang === "ka" ? "ვიდეო" : "Video"}</span>
                  <span className="muted">
                    {d.league} · {roundName(lang, video.match.round)} · {dateLabel(lang, video.match.date_label)}
                    {video.match.venue ? ` · ${placeName(lang, video.match.venue)}` : ""}
                  </span>
                </div>
                <Link href={L(lang, `/matches/${video.match.id}`)} className="lv-score">
                  <span className={isUs(video.match.home) ? "us" : ""}>{teamName(lang, video.match.home)}</span>
                  <b>
                    {video.match.home_score} : {video.match.away_score}
                  </b>
                  <span className={isUs(video.match.away) ? "us" : ""}>{teamName(lang, video.match.away)}</span>
                </Link>
                {goalLines(video.match, lang).map(([side, text]) => (
                  <p key={side} className="lv-goals">
                    <span aria-hidden="true">⚽</span> {text}
                  </p>
                ))}
              </div>
            )}
            <div className="video-embed" style={{ margin: 0, borderRadius: 0 }}>
              <iframe
                src={video.embed.src}
                title={video.news ? newsTitle(lang, video.news) : d.clubFull}
                loading="lazy"
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
            <div className="lead-video-body">
              {video.match?.played ? (
                <>
                  <ShareFb path={L(lang, `/matches/${video.match.id}`)} lang={lang} small />
                  <Link href={L(lang, `/matches/${video.match.id}`)} className="link-strong">
                    {lang === "ka" ? "მატჩის დეტალები →" : "Match details →"}
                  </Link>
                </>
              ) : video.news ? (
                <>
                  <Link href={L(lang, `/news/${video.news.slug}`)} className="lead-video-title">{newsTitle(lang, video.news)}</Link>
                  <ShareFb path={L(lang, `/news/${video.news.slug}`)} lang={lang} small />
                </>
              ) : null}
            </div>
          </article>
        </section>
      )}

      <section className="container h-two">
        <div className="card h-table">
          <div className="row-between" style={{ marginBottom: 8 }}>
            <h2>
              {d.league} — {d.table}
            </h2>
            <Link href={L(lang, "/matches")} className="link-strong">{d.fullTable}</Link>
          </div>
          <LeagueTable rows={around} compact lang={lang} total={standings.length} />
        </div>
        {us && (
          <div className="h-stats">
            <h2>{lang === "ka" ? "სეზონი ციფრებში" : "Season in numbers"}</h2>
            <div className="h-stats-grid">
              <div><b>{us.won}</b><span>{lang === "ka" ? "მოგება" : "Wins"}</span></div>
              <div><b>{us.goals_for}</b><span>{lang === "ka" ? "გატანილი გოლი" : "Goals scored"}</span></div>
              {bestWin ? (
                <div>
                  <b>{`${bestWin.home_score}:${bestWin.away_score}`}</b>
                  <span>
                    {lang === "ka" ? "დიდი მოგება — " : "Biggest win — "}
                    {teamName(lang, isUs(bestWin.home) ? bestWin.away : bestWin.home)}
                  </span>
                </div>
              ) : (
                <div><b>{us.played}</b><span>{lang === "ka" ? "მატჩი" : "Played"}</span></div>
              )}
              <div><b>{us.points}</b><span>{lang === "ka" ? "ქულა" : "Points"}</span></div>
            </div>
          </div>
        )}
      </section>

      <section className="h-honours">
        <div className="container">
          <span className="eyebrow">{lang === "ka" ? "1925 წლიდან" : "Since 1925"}</span>
          <h2 className="h2">{lang === "ka" ? "ტიტულები და რეკორდები" : "Honours & records"}</h2>
          <div className="h-hon-grid">
            {HONOURS[lang].map(([n, l]) => (
              <div key={l}>
                <b>{n}</b>
                <span>{l}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container h-club">
        <h2 className="h2">{lang === "ka" ? "კლუბი" : "The club"}</h2>
        <div className="h-club-grid">
          <Link href={L(lang, "/history")} className="h-tile">
            <img src="/history/history-1982.jpg" alt="" className="gray" />
            <span><b>{d.nav.history}</b>{lang === "ka" ? "1925 წლიდან დღემდე →" : "From 1925 to today →"}</span>
          </Link>
          <Link href={`${L(lang, "/news")}?cat=${encodeURIComponent("აკადემია")}`} className="h-tile">
            <img src={academyImg} alt="" />
            <span><b>{categoryName(lang, "აკადემია")}</b>U12 · U13 · U15 · U17 →</span>
          </Link>
          <Link href={L(lang, "/gallery")} className="h-tile">
            <img src="/history/history-1990.jpg" alt="" />
            <span><b>{d.nav.gallery}</b>{lang === "ka" ? "ფოტოები 1950-იანებიდან →" : "Photos since the 1950s →"}</span>
          </Link>
        </div>
      </section>
    </>
  );
}
