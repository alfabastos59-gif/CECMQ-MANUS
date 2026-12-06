import type { NewsItem, NewsResponse } from "@/app/types/news";

type NewsSource = {
  name: string;
  url: string;
  kind: "rss" | "html";
};

const CACHE_TTL_MS = 15 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 8_000;

const SOURCES: NewsSource[] = [
  {
    name: "Agência Brasil · Cultura",
    url: "https://agenciabrasil.ebc.com.br/radioagencia-nacional/rss/cultura/feed.xml",
    kind: "rss",
  },
  {
    name: "Agência Brasil · Educação",
    url: "https://agenciabrasil.ebc.com.br/rss/educacao/feed.xml",
    kind: "rss",
  },
  {
    name: "Agência Brasil · Últimas Notícias",
    url: "https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml",
    kind: "rss",
  },
  {
    name: "Fundação Biblioteca Nacional",
    url: "https://www.gov.br/bn/pt-br/central-de-conteudos/noticias",
    kind: "html",
  },
];

const FALLBACK_NEWS: NewsItem[] = [
  {
    id: "mec-livros-fcrb-2026-11-30",
    title: "MEC Livros reúne mais de 150 obras do acervo da FCRB",
    summary:
      "A plataforma reúne obras públicas da Fundação Casa de Rui Barbosa e amplia o acesso a conteúdos para leitura e pesquisa.",
    url: "https://www.gov.br/mec/pt-br/assuntos/noticias/2026/novembro/mec-livros-reune-mais-de-150-obras-do-acervo-da-fcrb/",
    source: "MEC · Educação e Pesquisa",
    publishedAt: "2026-11-30T00:00:00-03:00",
  },
  {
    id: "biblioteca-nacional-noticias",
    title: "Notícias e ações da Fundação Biblioteca Nacional",
    summary:
      "Acompanhe novidades sobre acervos, preservação, pesquisa e programação cultural da Biblioteca Nacional.",
    url: "https://www.gov.br/bn/pt-br/central-de-conteudos/noticias",
    source: "Fundação Biblioteca Nacional",
    publishedAt: "2026-11-29T00:00:00-03:00",
  },
  {
    id: "agencia-brasil-cultura",
    title: "Cultura e leitura em destaque na Agência Brasil",
    summary:
      "Veja as notícias mais recentes sobre cultura, educação, livros e iniciativas que aproximam o público da leitura.",
    url: "https://agenciabrasil.ebc.com.br/cultura",
    source: "Agência Brasil",
    publishedAt: "2026-11-28T00:00:00-03:00",
  },
];

let memoryCache: { items: NewsItem[]; updatedAt: string; expiresAt: number } | null = null;

function decodeEntities(value: string) {
  const named: Record<string, string> = {
    amp: "&",
    apos: "'",
    gt: ">",
    lt: "<",
    nbsp: " ",
    quot: '"',
  };

  return value
    .replace(/&#(x?[0-9a-f]+);/gi, (_, code: string) => {
      const parsed = code.toLowerCase().startsWith("x") ? parseInt(code.slice(1), 16) : parseInt(code, 10);
      return Number.isNaN(parsed) ? _ : String.fromCodePoint(parsed);
    })
    .replace(/&([a-z]+);/gi, (full, name: string) => named[name.toLowerCase()] ?? full);
}

function stripMarkup(value: string) {
  let clean = value;
  for (let pass = 0; pass < 2; pass += 1) {
    clean = decodeEntities(clean).replace(/<[^>]*>/g, " ");
  }
  return clean.replace(/\s+/g, " ").trim();
}

function shorten(value: string, limit = 180) {
  const clean = stripMarkup(value);
  if (clean.length <= limit) return clean;
  return `${clean.slice(0, limit - 1).trimEnd()}…`;
}

function getTag(block: string, tag: string) {
  const match = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i"));
  return match?.[1]?.trim() ?? "";
}

function getAttribute(value: string, attribute: string) {
  const match = value.match(new RegExp(`${attribute}\\s*=\\s*["']([^"']+)["']`, "i"));
  return match?.[1] ?? "";
}

function getLink(block: string) {
  const linkTag = block.match(/<link(?:\s[^>]*)?(?:\/>|>([\s\S]*?)<\/link>)/i);
  const fromText = linkTag?.[1] ? stripMarkup(linkTag[1]) : "";
  const fromAttribute = linkTag?.[0] ? getAttribute(linkTag[0], "href") : "";
  return decodeEntities(fromAttribute || fromText);
}

function getImage(block: string) {
  const mediaTag = block.match(/<(?:media:content|media:thumbnail|enclosure)(?:\s[^>]*)?\/?\s*>/i)?.[0] ?? "";
  const mediaUrl = getAttribute(mediaTag, "url") || getAttribute(mediaTag, "href");
  if (mediaUrl) return decodeEntities(mediaUrl);

  const encoded = getTag(block, "content:encoded");
  const imageMatch = encoded.match(/<img[^>]+src=["']([^"']+)["']/i);
  return imageMatch?.[1] ? decodeEntities(imageMatch[1]) : undefined;
}

function normalizeUrl(value: string, baseUrl: string) {
  if (!value) return "";
  try {
    return new URL(value, baseUrl).toString();
  } catch {
    return value;
  }
}

function parseRss(xml: string, source: NewsSource) {
  const blocks = [...xml.matchAll(/<(?:item|entry)(?:\s[^>]*)?>[\s\S]*?<\/(?:item|entry)>/gi)].map((match) => match[0]);
  return blocks.slice(0, 8).flatMap((block, index) => {
    const title = stripMarkup(getTag(block, "title"));
    const summary = shorten(getTag(block, "description") || getTag(block, "summary") || getTag(block, "content"));
    const url = normalizeUrl(getLink(block), source.url);
    const publishedAt = getTag(block, "pubDate") || getTag(block, "published") || getTag(block, "updated") || getTag(block, "dc:date");
    if (!title || !url) return [];

    return [{
      id: `${source.name}-${url}-${index}`,
      title,
      summary: summary || "Confira a notícia completa na fonte oficial.",
      url,
      source: source.name,
      publishedAt: Number.isNaN(Date.parse(publishedAt)) ? new Date().toISOString() : new Date(publishedAt).toISOString(),
      imageUrl: normalizeUrl(getImage(block) || "", source.url) || undefined,
    } satisfies NewsItem];
  });
}

function parseGovBrNews(html: string, source: NewsSource) {
  const items: NewsItem[] = [];
  const pattern = /<a[^>]+href=["']([^"']*\/noticias\/[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (const match of html.matchAll(pattern)) {
    const url = normalizeUrl(decodeEntities(match[1] ?? ""), source.url);
    const title = stripMarkup(match[2] ?? "");
    if (!url || title.length < 12 || title.length > 220) continue;
    if (items.some((item) => item.url === url)) continue;
    items.push({
      id: `${source.name}-${url}`,
      title,
      summary: "Leia a atualização completa no portal oficial da Fundação Biblioteca Nacional.",
      url,
      source: source.name,
      publishedAt: new Date().toISOString(),
    });
    if (items.length >= 8) break;
  }
  return items;
}

async function fetchText(url: string) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      headers: { accept: "application/rss+xml, application/xml, text/html;q=0.9, */*;q=0.8" },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Fonte retornou HTTP ${response.status}`);
    return await response.text();
  } finally {
    clearTimeout(timeout);
  }
}

function dedupeAndSort(items: NewsItem[]) {
  const unique = new Map<string, NewsItem>();
  for (const item of items) {
    const key = item.url || item.title.toLowerCase();
    if (!unique.has(key)) unique.set(key, item);
  }
  return [...unique.values()]
    .sort((a, b) => {
      const culturePriority = (item: NewsItem) => item.source === "Agência Brasil · Cultura" ? 0 : 1;
      return culturePriority(a) - culturePriority(b) || Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
    })
    .slice(0, 9);
}

function dedupe(items: NewsItem[]) {
  const unique = new Map<string, NewsItem>();
  for (const item of items) {
    const key = item.url || item.title.toLowerCase();
    if (!unique.has(key)) unique.set(key, item);
  }
  return [...unique.values()];
}

export async function getNews(): Promise<NewsResponse> {
  if (memoryCache && memoryCache.expiresAt > Date.now()) {
    return {
      items: memoryCache.items,
      updatedAt: memoryCache.updatedAt,
      cached: true,
      sources: SOURCES.map((source) => source.name),
    };
  }

  const loaded = await Promise.allSettled(
    SOURCES.map(async (source) => {
      const body = await fetchText(source.url);
      return source.kind === "rss" ? parseRss(body, source) : parseGovBrNews(body, source);
    }),
  );

  const sourceItems = loaded.map((result) => (result.status === "fulfilled" ? result.value : []));
  const firstBySource = sourceItems.flatMap((items) => items.slice(0, 1));
  const remainingRemoteItems = sourceItems.flatMap((items) => items.slice(1));
  const preferred = dedupe(firstBySource);
  const preferredUrls = new Set(preferred.map((item) => item.url));
  const remaining = dedupeAndSort([...remainingRemoteItems, ...FALLBACK_NEWS]).filter((item) => !preferredUrls.has(item.url));
  const items = [...preferred, ...remaining].slice(0, 9);
  const updatedAt = new Date().toISOString();
  memoryCache = { items, updatedAt, expiresAt: Date.now() + CACHE_TTL_MS };

  return {
    items,
    updatedAt,
    cached: false,
    sources: SOURCES.map((source) => source.name),
  };
}
