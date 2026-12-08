require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const profile = require("./models/profile");

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static("views/public"));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

function getInitials(fullName = "") {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "UP";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function formatSkills(rawSkills = "") {
  return rawSkills
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);
}

function normalizeUrl(url = "") {
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

app.get("/", (req, res) => {
  res.render("index");
});

app.post("/generate", async (req, res) => {
  try {
    const cleanName = (req.body.name || "").trim();
    const cleanBio = (req.body.bio || "").trim();

    if (!cleanName || !cleanBio) {
      return res.status(400).send("Name and Bio are required.");
    }

    const newProfile = await Profile.create({
      name: cleanName,
      bio: cleanBio,
      skills: formatSkills(req.body.skills),
      githubUrl: normalizeUrl(req.body.githubUrl),
      linkedinUrl: normalizeUrl(req.body.linkedinUrl),
      initials: getInitials(cleanName)
    });

    res.render("card", { profile: newProfile });
  } catch (err) {
    console.error(err);
    res.status(500).send("Failed to generate profile card.");
  }
});

app.get("/profiles/:id", async (req, res) => {
  try {
    const profile = await Profile.findById(req.params.id);
    if (!profile) return res.status(404).send("Profile not found.");
    res.render("card", { profile });
  } catch (err) {
    res.status(400).send("Invalid profile ID.");
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});