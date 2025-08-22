const mongoose = require("mongoose");

const fileSchema = new mongoose.Schema({
  hash: { type: String, required: true, unique: true },
  location: { type: String, required: true },
  fileName: { type: String, required: true },
  fileSize: { type: Number, required: true }, 
  fileType: { type: String, required: true }, 
  downloadedAt: { type: Date, default: Date.now }, 
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("File", fileSchema);
