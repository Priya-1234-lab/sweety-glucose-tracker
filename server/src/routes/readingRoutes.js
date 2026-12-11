const router = require("express").Router();
const auth = require("../middleware/auth");
const {
  listReadings, createReading, updateReading, deleteReading, reports
} = require("../controllers/readingController");

router.use(auth);
router.get("/", listReadings);
router.post("/", createReading);
router.put("/:id", updateReading);
router.delete("/:id", deleteReading);
router.get("/reports/summary", reports);

module.exports = router;
