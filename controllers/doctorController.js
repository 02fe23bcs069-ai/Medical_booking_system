const Doctor = require("../models/Doctor");

// Get doctors by department
exports.getDoctorsByDepartment = async (req, res) => {
  const { deptId } = req.params;
  const doctors = await Doctor.find({ department: deptId });
  res.json(doctors);
};

// 🔥 ADD THIS: Get ALL doctors
exports.getAllDoctors = async (req, res) => {
  const doctors = await Doctor.find();
  res.json(doctors);
};
