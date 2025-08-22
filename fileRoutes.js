const express = require("express");
const axios = require("axios");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const authenticate = require("../middlewares/authMiddleware");

const router = express.Router();

let fileSavePath = path.join(__dirname, "../uploads");

router.post("/update-path", authenticate, (req, res) => {
  const { newPath } = req.body;
  if (!fs.existsSync(newPath)) {
    return res.status(400).json({ message: "Invalid path." });
  }
  fileSavePath = newPath;
  res.json({ message: "Save path updated successfully." });
});

router.post("/check-file", authenticate, async (req, res) => {
  const { url } = req.body;
  if (!url.startsWith("http")) {
    return res.status(400).json({ message: "Invalid URL." });
  }

  try {
    const response = await axios.get(url, { responseType: "arraybuffer" });
    const fileHash = crypto.createHash("sha256").update(response.data).digest("hex");
    console.log(`Hash of the file from the URL "${url}": ${fileHash}`);

    const existingFile = fs.readdirSync(fileSavePath).find((file) => {
      const filePath = path.join(fileSavePath, file);
      const existingHash = crypto
        .createHash("sha256")
        .update(fs.readFileSync(filePath))
        .digest("hex");

        console.log(`Hash of existing file "${file}": ${existingHash}`);
      return existingHash === fileHash;
    });

    if (existingFile) {
      return res.json({ exists: true, location: path.join(fileSavePath, existingFile) });
    }

    res.json({ exists: false, location: null });
  } catch (error) {
    console.error("Error checking file:", error);
    res.status(500).json({ message: "Failed to check file." });
  }
});

router.post("/download-now", authenticate, async (req, res) => {
  const { url } = req.body;
  if (!url.startsWith("http")) {
    return res.status(400).json({ message: "Invalid URL." });
  }

  try {
    const response = await axios.get(url, { responseType: "arraybuffer" });
    const fileHash = crypto.createHash("sha256").update(response.data).digest("hex");
    const fileName = `file_${Date.now()}`;
    const filePath = path.join(fileSavePath, fileName);

    fs.writeFileSync(filePath, response.data);
    res.json({ message: "File downloaded successfully.", location: filePath });
  } catch (error) {
    console.error("Error downloading file:", error);
    res.status(500).json({ message: "Download failed." });
  }
});

router.get("/current-path", authenticate, (req, res) => {
  res.json({ currentPath: fileSavePath });
});

module.exports = router;
