import mongoose from "mongoose";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Parse .env.local
const envPath = join(__dirname, "../.env.local");
const envContent = readFileSync(envPath, "utf-8");
for (const line of envContent.split("\n")) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const idx = trimmed.indexOf("=");
  if (idx === -1) continue;
  const key = trimmed.slice(0, idx).trim();
  const val = trimmed.slice(idx + 1).trim().replace(/^"|"$/g, "");
  if (!process.env[key]) process.env[key] = val;
}

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) { console.error("MONGODB_URI not set"); process.exit(1); }

const AreaSchema = new mongoose.Schema(
  { name: { type: String, required: true, unique: true, trim: true } },
  { timestamps: true }
);
const SettingsSchema = new mongoose.Schema(
  { key: { type: String, required: true, unique: true }, value: { type: mongoose.Schema.Types.Mixed, required: true } },
  { timestamps: true }
);

const Area = mongoose.model("Area", AreaSchema);
const Settings = mongoose.model("Settings", SettingsSchema);

const AREAS = [
  "Karungallur", "Poompuhar", "Sirkazhi", "Mayiladuthurai", "Chidambaram",
  "Cuddalore", "Nagapattinam", "Thiruvarur", "Kumbakonam", "Tanjore",
];

const DEFAULT_SETTINGS = [
  { key: "registrationFee", value: 500 },
  { key: "maxPlayersPerArea", value: 20 },
  { key: "registrationOpen", value: true },
];

async function seed() {
  console.log("Connecting to MongoDB Atlas...");
  await mongoose.connect(MONGODB_URI);
  console.log("Connected.\n");

  console.log("=== Seeding Areas ===");
  let areasAdded = 0;
  for (const name of AREAS) {
    const exists = await Area.findOne({ name });
    if (!exists) {
      await Area.create({ name });
      console.log(`  + Area created: ${name}`);
      areasAdded++;
    } else {
      console.log(`  ~ Area exists:  ${name}`);
    }
  }
  console.log(`\nAreas: ${areasAdded} added, ${AREAS.length - areasAdded} already existed.\n`);

  console.log("=== Seeding Settings ===");
  let settingsAdded = 0;
  for (const { key, value } of DEFAULT_SETTINGS) {
    const exists = await Settings.findOne({ key });
    if (!exists) {
      await Settings.create({ key, value });
      console.log(`  + Setting created: ${key} = ${JSON.stringify(value)}`);
      settingsAdded++;
    } else {
      console.log(`  ~ Setting exists:  ${key} = ${JSON.stringify(exists.value)}`);
    }
  }
  console.log(`\nSettings: ${settingsAdded} added.\n`);

  await mongoose.disconnect();
  console.log("Done! MongoDB seeded successfully.");
}

seed().catch((err) => { console.error("Seed failed:", err); process.exit(1); });
