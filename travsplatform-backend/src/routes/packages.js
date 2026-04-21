// src/routes/packages.js
const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/auth");
const {
  getPackages,
  addPackage,
  updatePackage,
  deletePackage,
} = require("../controllers/packagesController");

// All package routes require auth
router.use(verifyToken);

// GET    /api/packages           →  get all packages for agent
router.get("/", getPackages);

// POST   /api/packages           →  add new package
router.post("/", addPackage);

// PUT    /api/packages/:packageId  →  update a package
router.put("/:packageId", updatePackage);

// DELETE /api/packages/:packageId  →  delete a package
router.delete("/:packageId", deletePackage);

module.exports = router;
