const { apiGet, listItems, mapComic, hasNext, taxonomyParam } = require("./komikuApi");
const getTerbaru = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const tipe = String(req.query.tipe || "").toLowerCase();
    const params = { sort: "latest", page };
    if (/^(manga|manhwa|manhua)$/.test(tipe)) Object.assign(params, await taxonomyParam(tipe));
    const response = await apiGet("/comics", params);
    const items = listItems(response).map(mapComic);
    res.json({ page, type: tipe || "all", items, results: items, data: items, hasNextPage: hasNext(response) });
  } catch (err) {
    console.error("GET /terbaru:", err.message);
    res.status(err.status || 502).json({ error: "Gagal mengambil komik terbaru dari Komiku API", detail: err.message });
  }
};
module.exports = { getTerbaru };
