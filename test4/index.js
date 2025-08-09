// server.js
const express = require("express");
const fetchdata = require("./scrape");
const moment = require("moment");
const app = express();
const PORT = 3002;

app.get("/getdata", async (req, res) => {
  try {
    const data = await fetchdata();
    console.log(data)
    require("fs").writeFileSync("data.json", JSON.stringify(data, null, 2));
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
