const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/departments", require("./routes/departmentRoutes"));
app.use("/api/doctors", require("./routes/doctorRoutes"));
app.use("/api/schedules", require("./routes/scheduleRoutes"));
app.use("/api/appointments", require("./routes/appointmentRoutes"));

require("./config/database")();

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
