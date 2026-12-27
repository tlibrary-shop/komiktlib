const { apiGet, listItems, mapComic, hasNext } = require("./komikuApi");
async function scrapeMangaData(page = 1) {
  const currentPage = Math.max(1, parseInt(page, 10) || 1);
  const response = await apiGet("/comics", { sort: "latest", page: currentPage });
  return { page: currentPage, results: listItems(response).map(mapComic), hasNextPage: hasNext(response) };
}
const getPustaka = {
  getPustakapage: async (req, res) => {
    try { res.json(await scrapeMangaData(1)); }
    catch (err) { res.status(err.status || 502).json({ error: "Gagal mengambil katalog komik", detail: err.message }); }
  },
  getPustakaPagination: async (req, res) => {
    try { res.json(await scrapeMangaData(req.params.page)); }
    catch (err) { res.status(err.status || 502).json({ error: "Gagal mengambil katalog komik", detail: err.message }); }
  },
};
module.exports = getPustaka;
