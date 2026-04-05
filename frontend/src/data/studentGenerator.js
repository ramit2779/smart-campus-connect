/**
 * Student dataset generator.
 * Generates 500+ records with reg numbers RA2211003010001 to RA2511003010999.
 * Run: node src/data/studentGenerator.js (or from project root with Node)
 * Writes src/data/students.json.
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const YEARS = [22, 23, 24, 25];
const DEPT_CODE = "11003010";
const MIN_SUFFIX = 1;
const MAX_SUFFIX = 999;
const MIN_RECORDS = 500;

const FIRST_NAMES = [
  "Aarav", "Aditya", "Akshay", "Ananya", "Aniket", "Arjun", "Aryan", "Ayush",
  "Dev", "Dhruv", "Ishita", "Karan", "Kavya", "Kriti", "Manish", "Neha",
  "Priya", "Rahul", "Riya", "Rohan", "Sneha", "Siddharth", "Tanvi", "Vikram",
  "Abhishek", "Aditi", "Amrita", "Anjali", "Arun", "Deepak", "Karthik", "Kavita",
  "Madhav", "Meera", "Nikhil", "Pooja", "Rajesh", "Sanjay", "Shreya", "Varun",
  "Vishal", "Yash", "Jashanveer", "Ramit", "Surya", "Raghav", "Ishaan", "Vivaan",
  "Aarushi", "Diya", "Anvi", "Myra", "Saisha", "Ved", "Reyansh", "Advik",
];

const LAST_NAMES = [
  "Sharma", "Singh", "Verma", "Kumar", "Patel", "Reddy", "Iyer", "Nair",
  "Gupta", "Mehta", "Joshi", "Desai", "Kapoor", "Malhotra", "Mandhan", "Rao",
  "Pillai", "Menon", "Nambiar", "Kulkarni", "Deshmukh", "Chavan", "Pawar",
  "Shah", "Mistry", "Bhatt", "Trivedi", "Jain", "Agarwal", "Sethi", "Khanna",
  "Chopra", "Saxena", "Tiwari", "Dubey", "Pandey", "Mishra", "Shukla", "Dwivedi",
];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min, max, decimals = 1) {
  const value = min + Math.random() * (max - min);
  return Math.round(value * 10 ** decimals) / 10 ** decimals;
}

function pick(arr) {
  return arr[randomInt(0, arr.length - 1)];
}

/** Generate unique reg numbers: RA + YY + 11003010 + NNNN (0001-0999). */
function generateRegNumbers(count) {
  const set = new Set();
  while (set.size < count) {
    const yy = pick(YEARS);
    const suffix = randomInt(MIN_SUFFIX, MAX_SUFFIX);
    const regNo = `RA${yy}${DEPT_CODE}${String(suffix).padStart(4, "0")}`;
    set.add(regNo);
  }
  return [...set];
}

/** Build one student object. */
function buildStudent(regNo, id) {
  const yy = parseInt(regNo.slice(2, 4), 10);
  const year = 2000 + yy;
  const name = `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
  const email = `${regNo.toLowerCase()}@srmist.edu.in`;
  const cgpa = randomFloat(6.0, 9.8);
  const attendance = randomInt(65, 98);

  return {
    id,
    name,
    regNo,
    year,
    department: "CTECH",
    email,
    cgpa,
    attendance,
  };
}

/** Generate the full dataset. */
export function generateStudents(count = MIN_RECORDS) {
  const regNumbers = generateRegNumbers(count);
  return regNumbers.map((regNo, index) => buildStudent(regNo, index + 1));
}

function main() {
  const count = Math.max(MIN_RECORDS, parseInt(process.env.STUDENT_COUNT, 10) || MIN_RECORDS);
  const students = generateStudents(count);
  const outPath = path.join(__dirname, "students.json");
  fs.writeFileSync(outPath, JSON.stringify(students, null, 2), "utf8");
  if (process.env.NODE_ENV !== "production") console.log(`Generated ${students.length} students → ${outPath}`);
}

main();
