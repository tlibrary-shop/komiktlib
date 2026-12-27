const { apiGet, listItems, mapComic } = require("./komikuApi");
const getRekomendasi = async (req, res) => {
  try {
    const response = await apiGet("/comics", { sort: "popular", page: 1 });
    res.json(listItems(response).map(mapComic));
  } catch (err) {
    console.error("GET /rekomendasi:", err.message);
    res.status(err.status || 502).json({ error: "Gagal mengambil rekomendasi komik dari Komiku API", detail: err.message });
  }
};
module.exports = { getRekomendasi };
