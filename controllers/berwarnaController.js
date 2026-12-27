const { apiGet, listItems, mapComic, hasNext } = require("./komikuApi");
const berwarnaController = {
  getBerwarnaList: async (req, res) => {
    try {
      const response = await apiGet("/comics", { sort: "latest", page: 1, color: "colored" });
      const results = listItems(response).map(mapComic);
      res.json({ status: true, message: "Success", data: { page: 1, results, total: results.length, hasNextPage: hasNext(response), success: true } });
    } catch (err) {
      res.status(err.status || 502).json({ status: false, message: "Gagal mengambil komik berwarna dari Komiku API", error: err.message });
    }
  },
  getBerwarnaByPage: async (req, res) => {
    const page = Number(req.params.page);
    if (!Number.isInteger(page) || page < 1) return res.status(400).json({ status: false, message: "Page parameter must be a positive integer", data: [] });
    try {
      const response = await apiGet("/comics", { sort: "latest", page, color: "colored" });
      const results = listItems(response).map(mapComic);
      res.json({ status: true, message: "Success", data: { page, results, total: results.length, hasNextPage: hasNext(response), success: true } });
    } catch (err) {
      res.status(err.status || 502).json({ status: false, message: "Gagal mengambil komik berwarna dari Komiku API", error: err.message, page });
    }
  },
};
module.exports = berwarnaController;
