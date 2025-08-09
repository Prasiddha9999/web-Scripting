// server.js
const express = require("express");
const fetchRashifal = require("./scrape");
const moment = require("moment");
const app = express();
const PORT = 3001;

app.get("/rashifal", async (req, res) => {
  try {
    const data = await fetchRashifal();
    console.log(data)
    require("fs").writeFileSync("rashifal.json", JSON.stringify(data, null, 2));
    console.log(`[${moment().format()}] ✅ Data scraped`);
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch rashifal" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
