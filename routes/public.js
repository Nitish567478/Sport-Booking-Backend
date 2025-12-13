const express = require("express");
const router = express.Router();

const Court = require("../models/Court");
const Equipment = require("../models/Equipment");
const Coach = require("../models/Coach");

router.get("/courts", async (req, res) => {
  const courts = await Court.find({ enabled: { $ne: false } });
  res.json(courts);
});

router.get("/equipment", async (req, res) => {
  res.json(await Equipment.find());
});

router.get("/coaches", async (req, res) => {
  res.json(await Coach.find());
});

module.exports = router;
