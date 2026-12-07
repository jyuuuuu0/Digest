import { XMLParser } from "fast-xml-parser";
import {
  BLOG_FEEDS,
  BLOG_MAX,
  BLOG_WINDOW_HOURS,
  GEEKNEWS_MAX,
  HN_MAX,
  HN_MIN_POINTS,
  REDDIT_MIN_SCORE,
  REDDIT_PER_SUB,
  REDDIT_SUBS,
  RELEASE_REPOS,
  TRENDING_MAX,
  WINDOW_HOURS,
} from "./config";

export type Candidate = {
  kind: "release" | "community" | "blog" | "trending";
  source: string;
  title: string;
  url: string;
  /** AI 요약에 넘길 본문 일부 */
  context: string;
  score: number | null;
  published_at: string | null;
};

const UA = "digest-collector/1.0 (personal dev news digest)";
const since = (hours = WINDOW_HOURS) => Date.now() - hours * 3600_000;
const isRecent = (iso?: string | null, hours = WINDOW_HOURS) =>
  !!iso && Date.parse(iso) >= since(hours);

function clip(text: string | undefined | null, max: number) {
  if (!text) return "";
  const clean = text
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  return clean.length > max ? `${clean.slice(0, max)}…` : clean;
}

async function getJson<T>(url: string, headers: Record<string, string> = {}): Promise<T> {
  const res = await fetch(url, { headers: { "User-Agent": UA, ...headers } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} ← ${url}`);
  return res.json() as Promise<T>;
}

async function getText(url: string): Promise<string> {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} ← ${url}`);
  return res.text();
}

/* ---------------- 공식 릴리스 ---------------- */

type GhRelease = {
  html_url: string;
  name: string | null;
  tag_name: string;
  body: string | null;
  draft: boolean;
  prerelease: boolean;
  published_at: string | null;
};

const PRE_TAG = /(canary|alpha|beta|rc|next|nightly|experimental|insiders|dev)/i;

export async function fetchReleases(): Promise<Candidate[]> {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const results = await Promise.allSettled(
    RELEASE_REPOS.map(async (repo) => {
      const list = await getJson<GhRelease[]>(
        `https://api.github.com/repos/${repo}/releases?per_page=10`,
        headers,
      );
      return list
        .filter((r) => !r.draft && !r.prerelease && !PRE_TAG.test(r.tag_name))
        .filter((r) => isRecent(r.published_at))
        .slice(0, 2)
        .map<Candidate>((r) => ({
          kind: "release",
          source: repo,
          title: `${repo.split("/")[1]} ${r.name?.trim() || r.tag_name}`,
          url: r.html_url,
          context: clip(r.body, 1500),
          score: null,
          published_at: r.published_at,
        }));
    }),
  );
  return settle("releases", results).flat();
}

/* ---------------- Hacker News ---------------- */

type HnHit = {
  objectID: string;
  title: string;
  url: string | null;
  points: number;
  created_at: string;
  story_text: string | null;
};

export async function fetchHackerNews(): Promise<Candidate[]> {
  const ts = Math.floor(since() / 1000);
  const data = await getJson<{ hits: HnHit[] }>(
    `https://hn.algolia.com/api/v1/search?tags=story&numericFilters=created_at_i>${ts},points>=${HN_MIN_POINTS}&hitsPerPage=50`,
  );
  return data.hits
    .sort((a, b) => b.points - a.points)
    .slice(0, HN_MAX)
    .map((h) => ({
      kind: "community",
      source: "Hacker News",
      title: h.title,
      url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
      context: clip(h.story_text, 500),
      score: h.points,
      published_at: h.created_at,
    }));
}

/* ---------------- Reddit ---------------- */

type RedditListing = {
  data: {
    children: {
      data: {
        title: string;
        permalink: string;
        url: string;
        score: number;
        selftext: string;
        created_utc: number;
        stickied: boolean;
      };
    }[];
  };
};

// Reddit 은 인증 없는 요청을 막기 때문에 앱 키(script 타입)가 있을 때만 OAuth 로 가져옵니다.
async function redditToken(): Promise<string | null> {
  const id = process.env.REDDIT_CLIENT_ID;
  const secret = process.env.REDDIT_CLIENT_SECRET;
  if (!id || !secret) return null;
  const res = await fetch("https://www.reddit.com/api/v1/access_token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": UA,
    },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) throw new Error(`Reddit 토큰 ${res.status}`);
  return ((await res.json()) as { access_token: string }).access_token;
}

export async function fetchReddit(): Promise<Candidate[]> {
  const token = await redditToken();
  if (!token) {
    console.log("  · reddit: REDDIT_CLIENT_ID/SECRET 없음, 건너뜀");
    return [];
  }
  const results = await Promise.allSettled(
    REDDIT_SUBS.map(async (sub) => {
      const data = await getJson<RedditListing>(
        `https://oauth.reddit.com/r/${sub}/top?t=day&limit=15&raw_json=1`,
        { Authorization: `Bearer ${token}` },
      );
      return data.data.children
        .map((c) => c.data)
        .filter((p) => !p.stickied && p.score >= REDDIT_MIN_SCORE)
        .slice(0, REDDIT_PER_SUB)
        .map<Candidate>((p) => ({
          kind: "community",
          source: `r/${sub}`,
          title: p.title,
          url: `https://www.reddit.com${p.permalink}`,
          context: clip(p.selftext || p.url, 600),
          score: p.score,
          published_at: new Date(p.created_utc * 1000).toISOString(),
        }));
    }),
  );
  return settle("reddit", results).flat();
}

/* ---------------- RSS / Atom ---------------- */

type FeedEntry = { title: string; url: string; summary: string; published: string | null };

const xml = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@" });

function text(v: unknown): string {
  if (v == null) return "";
  if (typeof v === "string" || typeof v === "number") return String(v);
  if (typeof v === "object" && "#text" in (v as object)) return String((v as { "#text": unknown })["#text"]);
  return "";
}

function atomLink(link: unknown): string {
  const links = Array.isArray(link) ? link : [link];
  const alt =
    links.find((l) => l?.["@rel"] === "alternate") ?? links.find((l) => !l?.["@rel"]) ?? links[0];
  return typeof alt === "string" ? alt : (alt?.["@href"] ?? "");
}

export function parseFeed(body: string): FeedEntry[] {
  const doc = xml.parse(body);
  if (doc.rss) {
    const items = [doc.rss.channel?.item ?? []].flat();
    return items.map((i: Record<string, unknown>) => ({
      title: text(i.title),
      url: text(i.link),
      summary: text(i["content:encoded"]) || text(i.description),
      published: i.pubDate ? new Date(text(i.pubDate)).toISOString() : null,
    }));
  }
  if (doc.feed) {
    const entries = [doc.feed.entry ?? []].flat();
    return entries.map((e: Record<string, unknown>) => ({
      title: text(e.title),
      url: atomLink(e.link),
      summary: text(e.summary) || text(e.content),
      published: text(e.published) || text(e.updated) || null,
    }));
  }
  return [];
}

export async function fetchGeekNews(): Promise<Candidate[]> {
  const entries = parseFeed(await getText("https://news.hada.io/rss/news"));
  return entries
    .filter((e) => isRecent(e.published))
    .slice(0, GEEKNEWS_MAX)
    .map((e) => ({
      kind: "community",
      source: "GeekNews",
      title: e.title,
      url: e.url,
      context: clip(e.summary, 600),
      score: null,
      published_at: e.published,
    }));
}

export async function fetchBlogs(): Promise<Candidate[]> {
  const results = await Promise.allSettled(
    BLOG_FEEDS.map(async (feed) =>
      parseFeed(await getText(feed.url))
        .filter((e) => isRecent(e.published, BLOG_WINDOW_HOURS))
        .map<Candidate>((e) => ({
          kind: "blog",
          source: feed.name,
          title: e.title,
          url: e.url,
          context: clip(e.summary, 600),
          score: null,
          published_at: e.published,
        })),
    ),
  );
  return settle("blogs", results, BLOG_FEEDS.map((f) => f.name)).flat().slice(0, BLOG_MAX);
}

/* ---------------- GitHub Trending ---------------- */

export async function fetchTrending(): Promise<Candidate[]> {
  const html = await getText("https://github.com/trending?since=daily");
  const articles = html.split('<article class="Box-row"').slice(1);
  return articles.slice(0, TRENDING_MAX).flatMap<Candidate>((a) => {
    const repo = a.match(/<h2[^>]*>\s*<a[^>]*href="\/([^"]+)"/)?.[1];
    if (!repo) return [];
    const desc = a.match(/<p class="col-9[^"]*">([\s\S]*?)<\/p>/)?.[1];
    const today = a.match(/([\d,]+)\s+stars today/)?.[1];
    return [
      {
        kind: "trending",
        source: "GitHub Trending",
        title: repo,
        url: `https://github.com/${repo}`,
        context: clip(desc, 300),
        score: today ? Number(today.replace(/,/g, "")) : null,
        published_at: null,
      },
    ];
  });
}

/* ---------------- 공통 ---------------- */

function settle<T>(label: string, results: PromiseSettledResult<T>[], names?: string[]): T[] {
  const ok: T[] = [];
  results.forEach((r, i) => {
    if (r.status === "fulfilled") ok.push(r.value);
    else console.warn(`  ⚠ ${label}${names ? ` (${names[i]})` : ""}: ${(r.reason as Error).message}`);
  });
  return ok;
}

export async function collectAll(): Promise<Candidate[]> {
  const sources = {
    releases: fetchReleases,
    hackerNews: fetchHackerNews,
    reddit: fetchReddit,
    geekNews: fetchGeekNews,
    blogs: fetchBlogs,
    trending: fetchTrending,
  };
  const entries = Object.entries(sources);
  const results = await Promise.allSettled(entries.map(([, fn]) => fn()));

  const all: Candidate[] = [];
  results.forEach((r, i) => {
    const name = entries[i][0];
    if (r.status === "fulfilled") {
      console.log(`  ✓ ${name}: ${r.value.length}`);
      all.push(...r.value);
    } else {
      console.warn(`  ✗ ${name}: ${(r.reason as Error).message}`);
    }
  });

  // 같은 URL 중복 제거
  const seen = new Set<string>();
  return all.filter((c) => c.url && !seen.has(c.url) && seen.add(c.url));
}
