const { apiGet, getThumbnail, getType, getGenres, chapterNumber, chapterApiLink } = require("./komikuApi");
const { BASE_URL } = require("./scraperUtils");
const getDetail = async (req, res) => {
  try {
    const slug = String(req.params.slug || "").replace(/\/$/, "");
    const response = await apiGet(`/comics/${encodeURIComponent(slug)}`);
    const comic = response.comic || response.data?.comic || response.data || response;
    if (!comic?.slug) return res.status(404).json({ error: "Komik tidak ditemukan" });
    const chapterResponse = await apiGet(`/comics/${encodeURIComponent(slug)}/chapters`);
    const rawChapters = Array.isArray(chapterResponse.chapters) ? chapterResponse.chapters : chapterResponse.data?.chapters || [];
    const chapters = rawChapters.map((chapter) => {
      const number = chapterNumber(chapter), legacyNumber = number.replace(".", "-");
      return { title: `Chapter ${number}`, originalLink: `${BASE_URL}/${slug}-chapter-${legacyNumber}/`,
        apiLink: chapterApiLink(slug, chapter), chapterNumber: number, views: "", date: chapter.published_at || "" };
    });
    res.json({ title: comic.title, alternativeTitle: (comic.alt_titles || []).join(", "), description: comic.synopsis || "",
      sinopsis: comic.synopsis || "", thumbnail: getThumbnail(comic),
      info: { "Judul Komik": comic.title, "Jenis Komik": getType(comic), "Status": comic.status?.name || "Unknown", "Pengarang": comic.author || "Unknown" },
      genres: getGenres(comic), slug, sourceUrl: `${BASE_URL}/manga/${slug}/`, chapters, similarKomik: [] });
  } catch (err) {
    console.error("GET /detail-komik:", err.message);
    res.status(err.status || 502).json({ error: "Gagal mengambil detail komik dari Komiku API", detail: err.message });
  }
};
module.exports = { getDetail };
