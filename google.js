const { google } = require("googleapis");

// ==============================
// 🔐 AUTH GOOGLE (ENV)
// ==============================
const auth = new google.auth.GoogleAuth({
  credentials: {
    type: "service_account",
    client_email: process.env.GOOGLE_CLIENT_EMAIL,
    private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  },
  scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});

const sheets = google.sheets({ version: "v4", auth });

const SPREADSHEET_ID = process.env.SPREADSHEET_ID;
const SHEET_NAME = "multy";

// ==============================
// 🔹 CHECK DEVICE
// ==============================
async function checkDevice(device_id) {
  try {
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: SHEET_NAME,
    });

    const rows = res.data.values || [];
    const dataRows = rows.slice(1);

    const devices = dataRows.map((r) => r[0]);

    console.log("📱 Device:", device_id);
    console.log("📊 Total:", devices.length);

    if (devices.includes(device_id)) {
      return true;
    }

    if (devices.length >= 5) {
      return false;
    }

    // tambah device baru
    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: SHEET_NAME,
      valueInputOption: "RAW",
      requestBody: {
        values: [
          [
            device_id,
            "",
            "",
            "",
            "",
            new Date().toISOString(),
          ],
        ],
      },
    });

    return true;
  } catch (err) {
    console.error("❌ GOOGLE ERROR:", err.message);
    return false;
  }
}

// ==============================
// 💾 SAVE DATA
// ==============================
async function saveData(data) {
  try {
    const {
      device_id,
      cookies,
      localStorage,
      sessionStorage,
      userAgent,
    } = data;

    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: SHEET_NAME,
    });

    const rows = res.data.values || [];

    let rowIndex = -1;

    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0] === device_id) {
        rowIndex = i + 1;
        break;
      }
    }

    const values = [
      [
        device_id,
        cookies,
        localStorage,
        sessionStorage,
        userAgent,
        new Date().toISOString(),
      ],
    ];

    if (rowIndex === -1) {
      console.log("➕ Tambah device baru");

      await sheets.spreadsheets.values.append({
        spreadsheetId: SPREADSHEET_ID,
        range: SHEET_NAME,
        valueInputOption: "RAW",
        requestBody: { values },
      });

    } else {
      console.log("✏️ Update device:", device_id);

      await sheets.spreadsheets.values.update({
        spreadsheetId: SPREADSHEET_ID,
        range: `${SHEET_NAME}!A${rowIndex}:F${rowIndex}`,
        valueInputOption: "RAW",
        requestBody: { values },
      });
    }

  } catch (err) {
    console.error("❌ SAVE ERROR:", err.message);
  }
}

module.exports = {
  checkDevice,
  saveData,
};