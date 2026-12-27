const { apiGet, listItems, mapComic, hasNext } = require("./komikuApi");
const getTerbaru = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const tipe = String(req.query.tipe || "").toLowerCase();
    const params = { sort: "latest", page };
    if (/^(manga|manhwa|manhua)$/.test(tipe)) params.type = tipe;
    const data = await apiGet("/comics", params);
    const items = listItems(data).map(mapComic);
    res.json({ page, type: tipe || "all", results: items, data: items, hasNextPage: hasNext(data) });
  } catch (err) {
    console.error("GET /terbaru:", err.message);
    res.status(err.status || 502).json({ error: "Gagal mengambil komik terbaru dari Komiku API", detail: err.message });
  }
};
module.exports = { getTerbaru };
