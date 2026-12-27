const { apiGet, chapterNumber } = require("./komikuApi");
const { BASE_URL } = require("./scraperUtils");
const getBacaChapter = async (req, res) => {
  try {
    const slug = String(req.params.slug || ""), chapter = String(req.params.chapter || "").replace(/-/g, ".");
    const [detailResponse, chaptersResponse, pagesResponse] = await Promise.all([
      apiGet(`/comics/${encodeURIComponent(slug)}`), apiGet(`/comics/${encodeURIComponent(slug)}/chapters`),
      apiGet(`/comics/${encodeURIComponent(slug)}/chapters/${encodeURIComponent(chapter)}/pages`) ]);
    const comic = detailResponse.comic || detailResponse.data?.comic || detailResponse.data || detailResponse;
    const rawChapters = Array.isArray(chaptersResponse.chapters) ? chaptersResponse.chapters : chaptersResponse.data?.chapters || [];
    const sorted = [...rawChapters].sort((a,b) => Number(a.number)-Number(b.number));
    const currentIndex = sorted.findIndex((item) => chapterNumber(item) === chapter || chapterNumber(item).replace(".", "-") === req.params.chapter);
    const current = currentIndex >= 0 ? sorted[currentIndex] : null;
    const pages = Array.isArray(pagesResponse.pages) ? pagesResponse.pages : pagesResponse.data?.pages || [];
    if (!pages.length) return res.status(404).json({ error: "Gambar chapter tidak ditemukan", detail: "Komiku tidak mengembalikan halaman untuk chapter ini." });
    const number = current ? chapterNumber(current) : chapter;
    const mapNav = (item) => item ? { apiLink: `/baca-chapter/${slug}/${chapterNumber(item).replace(".", "-")}`, chapter: chapterNumber(item) } : null;
    res.json({ title: `${comic.title || slug} Chapter ${number}`,
      mangaInfo: { title: comic.title || slug, originalLink: `${BASE_URL}/manga/${slug}/`, apiLink: `/detail-komik/${slug}`, slug },
      description: comic.synopsis || "", chapterInfo: { Chapter: number },
      images: pages.map((page, index) => ({ src: page.src, alt: `${comic.title || slug} Chapter ${number} Gambar ${index + 1}`, id: String(index + 1), fallbackSrc: page.src })),
      meta: { chapterNumber: number, totalImages: pages.length, publishDate: current?.published_at || "", viewAnalyticsUrl: "", slug },
      navigation: { prevChapter: mapNav(currentIndex > 0 ? sorted[currentIndex - 1] : null), nextChapter: mapNav(currentIndex >= 0 && currentIndex < sorted.length - 1 ? sorted[currentIndex + 1] : null), allChapters: `/detail-komik/${slug}` },
      additionalDescription: "" });
  } catch (err) {
    console.error("GET /baca-chapter:", err.message);
    res.status(err.status || 502).json({ error: "Gagal mengambil halaman chapter dari Komiku API", detail: err.message });
  }
};
module.exports = { getBacaChapter };
