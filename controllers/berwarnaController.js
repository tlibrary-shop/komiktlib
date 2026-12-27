const { apiGet, listItems, mapComic, hasNext } = require("./komikuApi");
async function load(page) {
  const taxonomyResponse = await apiGet("/taxonomies");
  const groups = Array.isArray(taxonomyResponse) ? taxonomyResponse : taxonomyResponse?.taxonomies || [];
  const match = groups.flatMap((group) => (group.terms || []).map((term) => ({ group, term })))
    .find(({ term }) => /^(berwarna|colored|color)$/i.test(term.slug) || /berwarna|colored/i.test(term.name));
  if (!match) return { page, results: [], total: 0, hasNextPage: false, success: true };
  const response = await apiGet("/comics", { sort: "latest", page, [match.group.key]: match.term.slug });
  const results = listItems(response).map(mapComic);
  return { page, results, total: Number(response.total || results.length), hasNextPage: hasNext(response), success: true };
}
const berwarnaController = {
  getBerwarnaList: async (req, res) => {
    try { const data = await load(1); res.json({ status: true, message: "Success", data }); }
    catch (err) { res.status(err.status || 502).json({ status: false, message: "Gagal mengambil komik berwarna dari Komiku API", error: err.message }); }
  },
  getBerwarnaByPage: async (req, res) => {
    const page = Number(req.params.page);
    if (!Number.isInteger(page) || page < 1) return res.status(400).json({ status: false, message: "Page parameter must be a positive integer", data: [] });
    try { const data = await load(page); res.json({ status: true, message: "Success", data }); }
    catch (err) { res.status(err.status || 502).json({ status: false, message: "Gagal mengambil komik berwarna dari Komiku API", error: err.message, page }); }
  },
};
module.exports = berwarnaController;
