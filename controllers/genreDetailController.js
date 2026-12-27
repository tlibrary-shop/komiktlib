const { apiGet, listItems, mapComic, hasNext } = require("./komikuApi");
async function handleGenreRequest(req, res) {
  try {
    const slug = String(req.params.slug || "");
    const page = Math.max(1, parseInt(req.params.page, 10) || 1);
    const taxonomiesResponse = await apiGet("/taxonomies");
    const taxonomies = Array.isArray(taxonomiesResponse) ? taxonomiesResponse : taxonomiesResponse?.taxonomies || [];
    const taxonomy = taxonomies.find((group) => (group.terms || []).some((term) => term.slug === slug));
    if (!taxonomy) return res.status(404).json({ success: false, error: "Genre tidak ditemukan" });
    const response = await apiGet("/comics", { sort: "latest", page, [taxonomy.key]: slug });
    const items = listItems(response).map((comic) => {
      const item = mapComic(comic);
      return { title: item.title, slug: item.slug, type: item.type, genre: item.genre, thumbnail: item.thumbnail,
        description: item.description, additionalInfo: item.readers, updateStatus: item.updateTime,
        apiMangaLink: item.apiDetailLink, chapters: { first: null, latest: null } };
    });
    const next = hasNext(response);
    res.json({ success: true, genre: slug, currentPage: page, totalManga: Number(response.total || items.length), hasNextPage: next,
      nextPageUrl: next ? `/genre/${slug}/page/${page + 1}` : null, data: items });
  } catch (err) {
    console.error("GET /genre/:slug:", err.message);
    res.status(err.status || 502).json({ success: false, error: "Gagal mengambil komik berdasarkan genre", detail: err.message });
  }
}
module.exports = { handleGenreRequest };
