const Department = require("../models/Department");

exports.getDepartments = async (req, res) => {
  res.json(await Department.find());
};

exports.addDepartment = async (req, res) => {
  await new Department(req.body).save();
  res.json({ message: "Department added" });
};
