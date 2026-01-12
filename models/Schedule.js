const mongoose = require("mongoose");

const scheduleSchema = new mongoose.Schema({
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor" },
  day: String,
  time: String
});

module.exports = mongoose.model("Schedule", scheduleSchema);
