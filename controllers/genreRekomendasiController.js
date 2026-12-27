const { apiGet } = require("./komikuApi");
const { BASE_URL } = require("./scraperUtils");
const genreRekomendasi = async (req, res) => {
  try {
    const response = await apiGet("/taxonomies");
    const groups = Array.isArray(response) ? response : response?.taxonomies || [];
    const genres = [];
    for (const group of groups) {
      for (const term of group.terms || []) {
        if (!term?.slug || !term?.name) continue;
        genres.push({ title: term.name, slug: term.slug, originalLink: `${BASE_URL}/genre/${term.slug}/`,
          readLink: `${BASE_URL}/genre/${term.slug}/`, apiGenreLink: `/genre/${term.slug}`, thumbnail: "" });
      }
    }
    res.json([...new Map(genres.map((item) => [item.slug, item])).values()]);
  } catch (err) {
    console.error("GET /genre-rekomendasi:", err.message);
    res.status(err.status || 502).json({ error: "Gagal mengambil rekomendasi genre dari Komiku API", detail: err.message });
  }
};
module.exports = { genreRekomendasi };
