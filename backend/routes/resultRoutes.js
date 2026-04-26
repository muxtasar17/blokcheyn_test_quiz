const express = require("express");
const { createResult, getResults } = require("../controllers/resultController");

const router = express.Router();

router.post("/result", createResult);
router.get("/results", getResults);

module.exports = router;
