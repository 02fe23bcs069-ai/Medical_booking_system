const router = require("express").Router();
const ctrl = require("../controllers/doctorController");

// Get all doctors
router.get("/all", ctrl.getAllDoctors);

// Get doctors by department
router.get("/department/:deptId", ctrl.getDoctorsByDepartment);

module.exports = router;
