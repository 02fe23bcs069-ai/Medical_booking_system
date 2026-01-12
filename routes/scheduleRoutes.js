const router = require("express").Router();
const scheduleController = require("../controllers/scheduleController");

router.post("/add", scheduleController.addSchedule);
router.get("/:doctorId", scheduleController.getByDoctor);

module.exports = router;
