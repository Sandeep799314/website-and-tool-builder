// src/routes/upload.js
const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/auth");
const { upload, uploadLogo } = require("../controllers/uploadController");

// POST /api/upload/logo  →  upload logo image (multipart/form-data, field: "logo")
router.post("/logo", verifyToken, upload.single("logo"), uploadLogo);

module.exports = router;
