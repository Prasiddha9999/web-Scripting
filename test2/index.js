const express = require("express");
const fs = require("fs");
const formattedData = require("./scrape");
const moment = require("moment");
const app = express();
const PORT = 3000;
const url = "https://www.pnct.net/";
const containerNumber = "CAIU6800532";
app.get("/pnct-scrape", async (req, res) => {
    try {
        const data = await formattedData(url, containerNumber);
        // fs.writeFileSync("data.json", JSON.stringify(data));
        console.log(data);
        return res.json(data);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error" });
    }
});
app.listen(PORT, () => {
    console.log(`API is running at http://localhost:${PORT}`);
});
