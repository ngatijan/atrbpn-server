require("dotenv").config();
const express = require("express");
const cors = require("cors");

const { checkDevice, saveData } = require("./google");

const app = express();

app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// ==============================
// ROOT
// ==============================
app.get("/", (req, res) => {
  res.send("🚀 API ATRBPN ONLINE");
});

// ==============================
// CHECK DEVICE
// ==============================
app.post("/check-device", async (req, res) => {
  const { device_id } = req.body;

  if (!device_id) {
    return res.status(400).json({ error: "device_id kosong" });
  }

  try {
    const allowed = await checkDevice(device_id);
    res.json({ allowed });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// ==============================
// SAVE DATA
// ==============================
app.post("/save-data", async (req, res) => {
  const { device_id } = req.body;

  if (!device_id) {
    return res.status(400).json({ error: "device_id kosong" });
  }

  try {
    await saveData(req.body);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Gagal simpan" });
  }
});

// ==============================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("🚀 Server jalan di port", PORT);
});