const { apiGet, listItems, mapComic, hasNext, taxonomyParam } = require("./komikuApi");
async function load(type, page) {
  const params = { sort: "popular", page };
  if (type) Object.assign(params, await taxonomyParam(type.toLowerCase()));
  const response = await apiGet("/comics", params);
  return { title: type ? `${type} Populer` : "Komik Populer", items: listItems(response).map(mapComic), hasNextPage: hasNext(response) };
}
const komikPopuler = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const [manga, manhwa, manhua] = await Promise.all([load("Manga", page), load("Manhwa", page), load("Manhua", page)]);
    res.json({ page, manga, manhwa, manhua });
  } catch (err) {
    console.error("GET /komik-populer:", err.message);
    res.status(err.status || 502).json({ error: "Gagal mengambil komik populer", detail: err.message });
  }
};
function handler(type) {
  return async (req, res) => {
    try {
      const page = Math.max(1, parseInt(req.query.page, 10) || 1);
      res.json({ ...(await load(type, page)), page });
    } catch (err) {
      res.status(err.status || 502).json({ error: "Gagal mengambil komik populer", detail: err.message });
    }
  };
}
module.exports = { komikPopuler, rekomendasiManga: handler("Manga"), rekomendasiManhwa: handler("Manhwa"), rekomendasiManhua: handler("Manhua") };
