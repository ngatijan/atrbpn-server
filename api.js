require("dotenv").config();
const express = require("express");
const { checkDevice, saveData } = require("./google");

const app = express();

// 🔥 penting: supaya bisa terima cookies besar
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// ===============================
// 🔥 ROOT TEST
// ===============================
app.get("/", (req, res) => {
  res.send("🚀 API RUNNING");
});

// ===============================
// 🔍 CHECK DEVICE
// ===============================
app.post("/check-device", async (req, res) => {
  console.log("📥 CHECK DEVICE:", req.body);

  const { device_id } = req.body;

  if (!device_id) {
    return res.status(400).json({ error: "device_id kosong" });
  }

  try {
    const allowed = await checkDevice(device_id);

    console.log("📤 HASIL:", allowed);

    res.json({ allowed });

  } catch (err) {
    console.error("❌ ERROR CHECK DEVICE:", err.message);
    res.status(500).json({ error: "Server error" });
  }
});

// ===============================
// 💾 SAVE DATA
// ===============================
app.post("/save-data", async (req, res) => {
  const { device_id } = req.body;

  console.log("📥 SAVE DATA:", device_id);

  if (!device_id) {
    return res.status(400).json({ error: "device_id kosong" });
  }

  try {
    await saveData(req.body);

    console.log("✅ DATA TERSIMPAN:", device_id);

    res.json({ success: true });

  } catch (err) {
    console.error("❌ ERROR SAVE DATA:", err.message);

    res.status(500).json({
      error: "Gagal simpan",
      detail: err.message
    });
  }
});

// ===============================
// ❌ GLOBAL ERROR HANDLER
// ===============================
app.use((err, req, res, next) => {
  console.error("💥 GLOBAL ERROR:", err);
  res.status(500).json({ error: "Internal server error" });
});

// ===============================
// 🚀 START SERVER
// ===============================
const PORT = 3000;

app.listen(PORT, () => {
  console.log(`🚀 Server running di http://127.0.0.1:${PORT}`);
});