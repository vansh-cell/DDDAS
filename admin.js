const express = require("express");
const File = require("../models/File");
const User = require("../models/User");
const router = express.Router();
const authenticate = require("../middlewares/authMiddleware");

router.get("/stats", authenticate, async (req, res) => {
  try {
    const fileDetails = await File.find().select(
      "fileName fileType fileSize location downloadedAt"
    );
    const totalFiles = await File.countDocuments();
    const duplicateFilesCount = totalFiles - new Set(fileDetails.map((f) => f.hash)).size;

    res.json({
      totalFiles,
      duplicateFilesCount,
      fileDetails,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch statistics." });
  }
});

module.exports = router;
