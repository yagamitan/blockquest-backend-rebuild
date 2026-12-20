const feeds = [
  { name: "CoinDesk", url: "https://www.coindesk.com/arc/outboundfeeds/rss/" },
  { name: "Cointelegraph", url: "https://cointelegraph.com/rss" },
];
let cache = { time: 0, articles: [], sources: [] };
let pending;
let lastAttempt = 0;

function decode(value = "") {
  return value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([\da-f]+);|&#(\d+);/gi, (_, hex, dec) => {
      const code = parseInt(hex || dec, hex ? 16 : 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
    })
    .replace(/&nbsp;/gi, " ").replace(/&quot;/gi, '"').replace(/&apos;|&#39;/gi, "'")
    .replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&amp;/gi, "&").trim();
}

function plain(value) {
  return decode(decode(value)).replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function httpsUrl(value) {
  try {
    const url = new URL(decode(value || ""));
    if (url.protocol !== "https:" || url.username || url.password) return "";
    return url.href;
  } catch { return ""; }
}

function attribute(tag, name) {
  return new RegExp("(?:^|\\s)" + name + "\\s*=\\s*([\\\"'])([\\s\\S]*?)\\1", "i").exec(tag)?.[2] || "";
}

function imageFrom(item, description) {
  const media = [...item.matchAll(/<(?:media:(?:content|thumbnail)|enclosure)\b[^>]*>/gi)];
  for (const [tag] of media) {
    const type = attribute(tag, "type");
    const medium = attribute(tag, "medium");
    if (type && !type.startsWith("image/") || medium && medium !== "image") continue;
    const url = httpsUrl(attribute(tag, "url"));
    if (url && (tag.startsWith("<media:") || type.startsWith("image/"))) return url;
  }
  const img = /<img\b[^>]*>/i.exec(decode(decode(description)))?.[0];
  return img ? httpsUrl(attribute(img, "src")) : "";
}

export function parseFeed(xml, source) {
  return [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].slice(0, 20).flatMap(([, item]) => {
    const tag = name => new RegExp("<" + name + "\\b[^>]*>([\\s\\S]*?)<\\/" + name + ">", "i").exec(item)?.[1] || "";
    const title = plain(tag("title")).slice(0, 250);
    const url = httpsUrl(tag("link"));
    const date = new Date(decode(tag("pubDate")));
    const description = tag("description") || tag("content:encoded");
    if (!title || !url || !Number.isFinite(date.getTime())) return [];
    return [{ title, url, source, published_at: date.toISOString(),
      summary: plain(description).slice(0, 320), image_url: imageFrom(item, description) }];
  });
}

async function rss(feed) {
  const response = await fetch(feed.url, { signal: AbortSignal.timeout(8000),
    headers: { Accept: "application/rss+xml, application/xml, text/xml" } });
  if (!response.ok) throw new Error("Feed unavailable");
  const xml = await response.text();
  if (xml.length > 5000000) throw new Error("Feed too large");
  const articles = parseFeed(xml, feed.name);
  if (!articles.length) throw new Error("Empty feed");
  return articles;
}

async function gecko(key) {
  const response = await fetch("https://pro-api.coingecko.com/api/v3/news?per_page=20", {
    headers: { "x-cg-pro-api-key": key }, signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("CoinGecko unavailable");
  const data = await response.json();
  const list = Array.isArray(data) ? data : data.news;
  if (!Array.isArray(list)) throw new Error("Invalid CoinGecko response");
  return list.flatMap(item => {
    const url = httpsUrl(item.url);
    if (!item.title || !url || !Number.isFinite(Date.parse(item.posted_at))) return [];
    return [{ title: plain(item.title), url, source: item.source_name || "CoinGecko",
      published_at: new Date(item.posted_at).toISOString(),
      summary: plain(item.description || "").slice(0, 320),
      image_url: httpsUrl(item.thumb || item.image || "") }];
  });
}

export async function getLiveNews() {
  if (Date.now() - lastAttempt < 300000) return { ...cache, stale: !cache.time || cache.stale || false };
  if (pending) return pending;
  pending = (async () => {
    const tasks = feeds.map(feed => ({ name: feed.name, run: () => rss(feed) }));
    if (process.env.COINGECKO_PRO_API_KEY) tasks.unshift({ name: "CoinGecko", run: () => gecko(process.env.COINGECKO_PRO_API_KEY) });
    const results = await Promise.allSettled(tasks.map(task => task.run()));
    const articles = results.flatMap(result => result.status === "fulfilled" ? result.value : []);
    const sources = tasks.map((task, i) => ({ name: task.name, available: results[i].status === "fulfilled" }));
    lastAttempt = Date.now();
    if (articles.length) {
      const unique = [...new Map(articles.map(article => [article.url, article])).values()]
        .sort((a, b) => b.published_at.localeCompare(a.published_at)).slice(0, 40);
      cache = { time: Date.now(), articles: unique, sources, stale: false };
    } else {
      cache = { ...cache, sources, stale: true };
    }
    return cache;
  })().finally(() => { pending = null; });
  return pending;
}
