const mongoose = require("mongoose");

const facultySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    department: { type: String, default: "General" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Faculty", facultySchema);
