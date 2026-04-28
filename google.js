const { google } = require("googleapis");

const auth = new google.auth.GoogleAuth({
  keyFile: __dirname + "/credentials.json",
  scopes: ["https://www.googleapis.com/auth/spreadsheets"]
});

const SPREADSHEET_ID = "1F86nOYWv1ot-npUkIXGkrqy-Dic90tE_j3PeYo6QR2s";
const SHEET_NAME = "multy";

// ===============================
// 🔹 CHECK DEVICE
// ===============================
async function checkDevice(device_id) {
  try {
    const client = await auth.getClient();
    const sheets = google.sheets({ version: "v4", auth: client });

    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: SHEET_NAME
    });

    const rows = res.data.values || [];

    // 🔥 skip header
    const dataRows = rows.slice(1);

    const devices = dataRows.map(r => r[0]);

    console.log("📱 Device masuk:", device_id);
    console.log("📊 Total device:", devices.length);

    // ✅ sudah ada
    if (devices.includes(device_id)) {
      return true;
    }

    // ❌ limit 5 device
    if (devices.length >= 5) {
      return false;
    }

    // ➕ tambah device baru
    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: SHEET_NAME,
      valueInputOption: "RAW",
      requestBody: {
        values: [
          [
            device_id,
            "", // cookies
            "", // localStorage
            "", // sessionStorage
            "", // userAgent
            new Date().toISOString()
          ]
        ]
      }
    });

    return true;

  } catch (error) {
    console.error("❌ ERROR GOOGLE API:", error.message);
    return false;
  }
}

// ===============================
// 🔥 SAVE DATA (UPDATE DEVICE)
// ===============================
async function saveData(data) {
  try {
    const client = await auth.getClient();
    const sheets = google.sheets({ version: "v4", auth: client });

    const {
      device_id,
      cookies,
      localStorage,
      sessionStorage,
      userAgent
    } = data;

    // 🔍 ambil semua data
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: SHEET_NAME
    });

    const rows = res.data.values || [];

    // cari baris device
    let rowIndex = -1;

    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0] === device_id) {
        rowIndex = i + 1; // karena sheet mulai dari 1
        break;
      }
    }

    // ❌ jika tidak ditemukan → tambah baru
    if (rowIndex === -1) {
      console.log("➕ Device belum ada, tambah baru");

      await sheets.spreadsheets.values.append({
        spreadsheetId: SPREADSHEET_ID,
        range: SHEET_NAME,
        valueInputOption: "RAW",
        requestBody: {
          values: [
            [
              device_id,
              cookies,
              localStorage,
              sessionStorage,
              userAgent,
              new Date().toISOString()
            ]
          ]
        }
      });

      return;
    }

    // ✅ update data device
    console.log("✏️ Update device:", device_id);

    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: `${SHEET_NAME}!A${rowIndex}:F${rowIndex}`,
      valueInputOption: "RAW",
      requestBody: {
        values: [
          [
            device_id,
            cookies,
            localStorage,
            sessionStorage,
            userAgent,
            new Date().toISOString()
          ]
        ]
      }
    });

  } catch (error) {
    console.error("❌ ERROR SAVE DATA:", error.message);
  }
}

// ===============================
module.exports = {
  checkDevice,
  saveData
};