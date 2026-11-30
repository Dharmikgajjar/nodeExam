const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Faculty = require("./models/Faculty");
const Attendance = require("./models/Attendance");
const auth = require("./middleware/auth");

const app = express();
app.use(express.json());


mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("MongoDB error:", err.message));


const getToday = () => new Date().toLocaleDateString("en-IN");


app.get("/", (req, res) => {
  res.send("Attendance API is running");
});


app.post("/api/faculty/register", async (req, res) => {
  try {
    const { name, email, password, department } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "name, email and password are required" });
    }

    const exists = await Faculty.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: "Faculty already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const faculty = await Faculty.create({ name, email, password: hashedPassword, department });

    res.status(201).json({
      message: "Faculty registered successfully",
      faculty: { id: faculty._id, name: faculty.name, email: faculty.email, department: faculty.department },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


app.post("/api/faculty/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "email and password are required" });
    }

    const faculty = await Faculty.findOne({ email });
    if (!faculty) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, faculty.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign({ id: faculty._id }, process.env.JWT_SECRET, { expiresIn: "1d" });

    res.json({
      message: "Login successful",
      token,
      faculty: { id: faculty._id, name: faculty.name, email: faculty.email },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


app.post("/api/attendance/mark", auth, async (req, res) => {
  try {
    const today = getToday();
    const status = req.body.status || "Present";

    const already = await Attendance.findOne({ faculty: req.faculty._id, date: today });
    if (already) {
      return res.status(400).json({ message: "Attendance already marked for today" });
    }

    const attendance = await Attendance.create({
      faculty: req.faculty._id,
      date: today,
      status,
    });

    res.status(201).json({ message: "Attendance marked successfully", attendance });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


app.get("/api/attendance/today", auth, async (req, res) => {
  try {
    const today = getToday();
    const records = await Attendance.find({ date: today }).populate("faculty", "name email department");

    res.json({ date: today, count: records.length, records });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


app.get("/api/attendance", auth, async (req, res) => {
  try {
    const { date, from, to } = req.query;
    const filter = {};

    if (date) {
      filter.date = date;
    } else if (from && to) {
      filter.date = { $gte: from, $lte: to };
    }

    const records = await Attendance.find(filter)
      .populate("faculty", "name email department")
      .sort({ date: -1 });

    res.json({ count: records.length, records });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


app.get("/api/attendance/my", auth, async (req, res) => {
  try {
    const records = await Attendance.find({ faculty: req.faculty._id }).sort({ date: -1 });
    res.json({ count: records.length, records });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));