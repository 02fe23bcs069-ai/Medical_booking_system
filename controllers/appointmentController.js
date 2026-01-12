const Appointment = require("../models/Appointment");

exports.book = async (req, res) => {
  await new Appointment(req.body).save();
  res.json({ message: "Appointment booked" });
};
