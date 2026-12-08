const mongoose = require("mongoose");

const profileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    bio: { type: String, required: true, trim: true },
    skills: [{ type: String, trim: true }],
    githubUrl: { type: String, trim: true },
    linkedinUrl: { type: String, trim: true },
    initials: { type: String, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Profile", profileSchema);