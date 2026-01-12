const Schedule = require("../models/Schedule");

exports.getSchedules = async (req, res) => {
  res.json(await Schedule.find({ doctor: req.params.doctorId }));
};
