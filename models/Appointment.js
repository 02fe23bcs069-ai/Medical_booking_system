const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor" },
  schedule: { type: mongoose.Schema.Types.ObjectId, ref: "Schedule" },
  status: { type: String, default: "Booked" }
});

module.exports = mongoose.model("Appointment", appointmentSchema);
