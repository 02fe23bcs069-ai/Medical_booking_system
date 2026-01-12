const Doctor = require("../models/Doctor");

// Doctor Login
exports.doctorLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const doctor = await Doctor.findOne({ email });

    if (!doctor) {
      return res.status(401).json({ message: "Doctor not found" });
    }

    if (doctor.password !== password) {
      return res.status(401).json({ message: "Invalid password" });
    }

    res.json({
      message: "Login successful",
      doctorId: doctor._id,
      doctorName: doctor.name
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
