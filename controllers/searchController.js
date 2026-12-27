const { apiGet, listItems, mapComic } = require("./komikuApi");
const getSearch = async (req, res) => {
  const keyword = String(req.query.q || "").trim();
  if (!keyword) return res.status(400).json({ error: "Parameter q wajib diisi" });
  try {
    const response = await apiGet("/search", { q: keyword, page: Math.max(1, Number(req.query.page) || 1) });
    const data = listItems(response).map((comic) => mapComic(comic));
    res.json({ status: true, message: data.length ? "Berhasil mendapatkan hasil pencarian" : "Tidak ada hasil pencarian ditemukan", keyword, total: data.length, data });
  } catch (err) {
    console.error("GET /search:", err.message);
    res.status(err.status || 502).json({ status: false, message: "Gagal mengambil data pencarian", error: err.message, data: [] });
  }
};
module.exports = { getSearch };
