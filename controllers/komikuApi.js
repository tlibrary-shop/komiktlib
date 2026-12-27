const axios = require("axios");
const { BASE_URL } = require("./scraperUtils");

const API_BASE = `${BASE_URL}/api`;
const headers = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0.0.0 Safari/537.36",
  Accept: "application/json, text/plain, */*",
  "Accept-Language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7",
  "X-Requested-With": "XMLHttpRequest",
  Referer: `${BASE_URL}/`,
};

async function apiGet(path, params = {}) {
  const response = await axios.get(`${API_BASE}${path}`, {
    params,
    headers,
    timeout: 20000,
    validateStatus: (status) => status >= 200 && status < 500,
  });
  if (response.status >= 400) {
    const error = new Error(`Komiku API mengembalikan HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }
  if (!response.data || typeof response.data !== "object") {
    throw new Error("Respons Komiku API bukan JSON yang valid");
  }
  return response.data;
}

function getThumbnail(comic) {
  const variants = comic?.thumbnail?.variants;
  if (!variants || typeof variants !== "object") return "";
  return Object.values(variants).find((url) => typeof url === "string" && url) || "";
}
function getType(comic) { return comic?.type?.name || "Unknown"; }
function getGenres(comic) { return (comic?.genres || []).map((g) => g.name).filter(Boolean); }
function getStats(comic) { return comic?.stats || {}; }
function mapComic(comic) {
  const slug = comic?.slug || "";
  const chapterNumber = comic?.latest_chapter?.number ?? comic?.latestChapter?.number ?? "";
  return {
    title: comic?.title || "Judul Tidak Tersedia",
    slug,
    mangaSlug: slug,
    originalLink: slug ? `${BASE_URL}/manga/${slug}/` : "",
    url: slug ? `${BASE_URL}/manga/${slug}/` : "",
    href: slug ? `/detail-komik/${slug}/` : "",
    apiDetailLink: slug ? `/detail-komik/${slug}` : null,
    detailUrl: slug ? `/detail-komik/${slug}` : null,
    apiMangaLink: slug ? `/detail-komik/${slug}` : null,
    thumbnail: getThumbnail(comic),
    type: getType(comic),
    genre: getGenres(comic).join(", "),
    genres: getGenres(comic),
    description: comic?.synopsis || "",
    altTitle: comic?.alt_titles?.[0] || null,
    readers: getStats(comic).views_total != null ? String(getStats(comic).views_total) : "",
    updateTime: comic?.updated_at || "",
    latestChapter: chapterNumber === "" ? "" : `Chapter ${chapterNumber}`,
    latestChapterTitle: chapterNumber === "" ? "" : `Chapter ${chapterNumber}`,
    chapterNumber: chapterNumber === "" ? "" : String(chapterNumber),
    apiChapterLink: slug && chapterNumber !== "" ? `/baca-chapter/${slug}/${String(chapterNumber).replace(".", "-")}` : null,
    originalChapterLink: slug && chapterNumber !== "" ? `${BASE_URL}/${slug}-chapter-${String(chapterNumber).replace(".", "-")}/` : null,
    latestChapterLink: slug && chapterNumber !== "" ? `${BASE_URL}/${slug}-chapter-${String(chapterNumber).replace(".", "-")}/` : null,
    isColored: getGenres(comic).some((genre) => /berwarna|colored/i.test(genre)),
  };
}
async function taxonomyParam(termSlug) {
  const response = await apiGet("/taxonomies");
  const groups = Array.isArray(response) ? response : response?.taxonomies || [];
  const match = groups.flatMap((group) => (group.terms || []).map((term) => ({ group, term })))
    .find(({ term }) => term.slug === termSlug);
  return match ? { [match.group.key]: match.term.slug } : {};
}
function listItems(data) { return Array.isArray(data?.items) ? data.items : []; }
function hasNext(data) {
  if (typeof data?.has_next_page === "boolean") return data.has_next_page;
  const page = Number(data?.page || 1), perPage = Number(data?.per_page || 0), total = Number(data?.total || 0);
  return perPage > 0 && page * perPage < total;
}
function chapterNumber(chapter) {
  const raw = chapter?.number ?? String(chapter?.slug || "").replace(/^chapter-/, "").replace(/-/g, ".");
  return String(raw);
}
function chapterApiLink(slug, chapter) {
  return `/baca-chapter/${slug}/${chapterNumber(chapter).replace(".", "-")}`;
}
module.exports = { API_BASE, apiGet, getThumbnail, getType, getGenres, getStats, mapComic, listItems, hasNext, chapterNumber, chapterApiLink, taxonomyParam };
