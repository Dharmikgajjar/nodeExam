const jwt = require("jsonwebtoken");
const Faculty = require("../models/Faculty");


const auth = async (req, res, next) => {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token, access denied" });
    }

    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const faculty = await Faculty.findById(decoded.id).select("-password");
    if (!faculty) {
      return res.status(401).json({ message: "Faculty not found" });
    }

    req.faculty = faculty; 
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

module.exports = auth;
