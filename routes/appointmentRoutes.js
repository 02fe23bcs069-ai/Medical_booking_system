const router = require("express").Router();
const appointmentController = require("../controllers/appointmentController");

router.post("/book", appointmentController.bookAppointment);
router.get("/doctor/:doctorId", appointmentController.getDoctorAppointments);

module.exports = router;
