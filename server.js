const express = require("express");
const fs = require("fs");
const app = express();

app.use(express.json());

const FILE = "./codes.json";

// load saved data
function loadCodes() {
    if (!fs.existsSync(FILE)) return {};
    return JSON.parse(fs.readFileSync(FILE));
}

// save data
function saveCodes(data) {
    fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

// CREATE CODE (Discord)
app.post("/create", (req, res) => {
    const { code, userId } = req.body;

    let codes = loadCodes();

    codes[code] = {
        used: false,
        userId: userId || null
    };

    saveCodes(codes);

    res.json({ success: true });
});

// CHECK CODE (Roblox)
app.get("/check/:code", (req, res) => {
    let codes = loadCodes();

    const code = req.params.code.toUpperCase();

    if (!codes[code]) {
        return res.json({ valid: false });
    }

    if (codes[code].used) {
        return res.json({ valid: false });
    }

    res.json({ valid: true, userId: codes[code].userId });
});

// REDEEM CODE (Roblox)
app.post("/redeem", (req, res) => {
    let codes = loadCodes();

    const code = req.body.code.toUpperCase();

    if (!codes[code] || codes[code].used) {
        return res.json({ success: false });
    }

    codes[code].used = true;

    saveCodes(codes);

    res.json({ success: true });
});

app.listen(3000, () => {
    console.log("API running on port 3000");
});