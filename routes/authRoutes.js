const router = require("express").Router();
const authController = require("../controllers/authController");

// Doctor login route
router.post("/doctor-login", authController.doctorLogin);

module.exports = router;
