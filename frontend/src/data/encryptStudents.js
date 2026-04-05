/**
 * One-time script to encrypt students.json into students.encrypted.json.
 * Key must match the key in src/utils/secureData.js.
 * Run from project root: node src/data/encryptStudents.js
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import CryptoJS from "crypto-js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const KEY = "CampusLinkStudentDataKey2026";

const studentsPath = path.join(__dirname, "students.json");
const outPath = path.join(__dirname, "students.encrypted.json");

const raw = fs.readFileSync(studentsPath, "utf8");
const data = JSON.parse(raw);
const encrypted = CryptoJS.AES.encrypt(JSON.stringify(data), KEY).toString();

fs.writeFileSync(outPath, JSON.stringify({ encrypted }), "utf8");
if (process.env.NODE_ENV !== "production") console.log(`Encrypted ${data.length} records → ${outPath}`);
