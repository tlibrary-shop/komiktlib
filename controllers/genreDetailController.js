const { apiGet, listItems, mapComic, hasNext } = require("./komikuApi");
async function handleGenreRequest(req, res) {
  try {
    const slug = String(req.params.slug || "");
    const page = Math.max(1, parseInt(req.params.page, 10) || 1);
    const response = await apiGet("/comics", { sort: "latest", page, genre: slug });
    const items = listItems(response).map((comic) => {
      const item = mapComic(comic);
      return { title: item.title, slug: item.slug, type: item.type, genre: item.genre, thumbnail: item.thumbnail,
        description: item.description, additionalInfo: item.readers, updateStatus: item.updateTime,
        apiMangaLink: item.apiDetailLink, chapters: { first: null, latest: item.latestChapter ? { chapter: item.latestChapter, link: item.latestChapterLink, apiLink: item.apiChapterLink } : null } };
    });
    const next = hasNext(response);
    res.json({ success: true, genre: slug, currentPage: page, totalManga: items.length, hasNextPage: next,
      nextPageUrl: next ? `/genre/${slug}/page/${page + 1}` : null, data: items });
  } catch (err) {
    console.error("GET /genre/:slug:", err.message);
    res.status(err.status || 502).json({ success: false, error: "Gagal mengambil komik berdasarkan genre", detail: err.message });
  }
}
module.exports = { handleGenreRequest };
