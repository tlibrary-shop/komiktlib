const { apiGet } = require("./komikuApi");
const getGenreAll = async (req, res) => {
  try {
    const taxonomies = await apiGet("/taxonomies");
    const groups = Array.isArray(taxonomies) ? taxonomies : taxonomies?.taxonomies || [];
    const genres = [];
    for (const taxonomy of groups) {
      for (const term of taxonomy.terms || []) {
        if (!term?.slug || !term?.name) continue;
        genres.push({ title: term.name, slug: term.slug, apiGenreLink: `/genre/${term.slug}`, titleAttr: term.name });
      }
    }
    res.json([...new Map(genres.map((item) => [item.slug, item])).values()]);
  } catch (err) {
    console.error("GET /genre-all:", err.message);
    res.status(err.status || 502).json({ error: "Gagal mengambil daftar genre dari Komiku API", detail: err.message });
  }
};
module.exports = { getGenreAll };
