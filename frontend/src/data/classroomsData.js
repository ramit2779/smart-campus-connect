/**
 * Initial classroom data – blocks: Hi-Tech, CRC, Main, University Building,
 * Tech Park, BioTech, B.Arch Annex, Faculty of Management.
 * Totals: Main Campus 106, University Building 74, Annexure I 163, Total 343.
 */
import { CLASSROOM_TOTALS } from "./classroomSchema.js";

const rooms = [
  // Hi-Tech Block – Main Campus
  { id: 1, campus: "Main Campus", blockName: "Hi-Tech Block", floor: 1, roomNumber: "HT-101", roomSizeSqFt: 720, seatingCapacity: 60, projector: true, wifi: true, deskType: "Fixed" },
  { id: 2, campus: "Main Campus", blockName: "Hi-Tech Block", floor: 1, roomNumber: "HT-102", roomSizeSqFt: 680, seatingCapacity: 55, projector: true, wifi: true, deskType: "Movable" },
  { id: 3, campus: "Main Campus", blockName: "Hi-Tech Block", floor: 2, roomNumber: "HT-201", roomSizeSqFt: 800, seatingCapacity: 70, projector: true, wifi: true, deskType: "Combination" },
  { id: 4, campus: "Main Campus", blockName: "Hi-Tech Block", floor: 3, roomNumber: "HT-301", roomSizeSqFt: 600, seatingCapacity: 48, projector: false, wifi: true, deskType: "Fixed" },
  // CRC Block – Main Campus
  { id: 5, campus: "Main Campus", blockName: "CRC Block", floor: 1, roomNumber: "CRC-101", roomSizeSqFt: 900, seatingCapacity: 80, projector: true, wifi: true, deskType: "Theater" },
  { id: 6, campus: "Main Campus", blockName: "CRC Block", floor: 1, roomNumber: "CRC-102", roomSizeSqFt: 750, seatingCapacity: 65, projector: true, wifi: true, deskType: "Fixed" },
  { id: 7, campus: "Main Campus", blockName: "CRC Block", floor: 2, roomNumber: "CRC-201", roomSizeSqFt: 850, seatingCapacity: 72, projector: true, wifi: true, deskType: "Seminar" },
  // Main Block – Main Campus
  { id: 8, campus: "Main Campus", blockName: "Main Block", floor: 1, roomNumber: "MB-101", roomSizeSqFt: 660, seatingCapacity: 50, projector: true, wifi: true, deskType: "Fixed" },
  { id: 9, campus: "Main Campus", blockName: "Main Block", floor: 1, roomNumber: "MB-102", roomSizeSqFt: 700, seatingCapacity: 56, projector: true, wifi: true, deskType: "Movable" },
  { id: 10, campus: "Main Campus", blockName: "Main Block", floor: 2, roomNumber: "MB-201", roomSizeSqFt: 780, seatingCapacity: 62, projector: true, wifi: true, deskType: "Combination" },
  { id: 11, campus: "Main Campus", blockName: "Main Block", floor: 3, roomNumber: "MB-301", roomSizeSqFt: 620, seatingCapacity: 45, projector: false, wifi: true, deskType: "Fixed" },
  // University Building
  { id: 12, campus: "University Building", blockName: "University Building", floor: 1, roomNumber: "UB-101", roomSizeSqFt: 820, seatingCapacity: 68, projector: true, wifi: true, deskType: "Theater" },
  { id: 13, campus: "University Building", blockName: "University Building", floor: 1, roomNumber: "UB-102", roomSizeSqFt: 740, seatingCapacity: 60, projector: true, wifi: true, deskType: "Fixed" },
  { id: 14, campus: "University Building", blockName: "University Building", floor: 2, roomNumber: "UB-201", roomSizeSqFt: 760, seatingCapacity: 64, projector: true, wifi: true, deskType: "Movable" },
  { id: 15, campus: "University Building", blockName: "University Building", floor: 3, roomNumber: "UB-301", roomSizeSqFt: 690, seatingCapacity: 52, projector: true, wifi: true, deskType: "Seminar" },
  // Tech Park – Main Campus
  { id: 16, campus: "Main Campus", blockName: "Tech Park", floor: 1, roomNumber: "TP-101", roomSizeSqFt: 880, seatingCapacity: 75, projector: true, wifi: true, deskType: "Combination" },
  { id: 17, campus: "Main Campus", blockName: "Tech Park", floor: 2, roomNumber: "TP-201", roomSizeSqFt: 710, seatingCapacity: 58, projector: true, wifi: true, deskType: "Fixed" },
  { id: 18, campus: "Main Campus", blockName: "Tech Park", floor: 2, roomNumber: "TP-202", roomSizeSqFt: 650, seatingCapacity: 50, projector: false, wifi: true, deskType: "Movable" },
  // BioTech – Main Campus
  { id: 19, campus: "Main Campus", blockName: "BioTech", floor: 1, roomNumber: "BT-101", roomSizeSqFt: 730, seatingCapacity: 55, projector: true, wifi: true, deskType: "Fixed" },
  { id: 20, campus: "Main Campus", blockName: "BioTech", floor: 1, roomNumber: "BT-102", roomSizeSqFt: 680, seatingCapacity: 48, projector: true, wifi: true, deskType: "Movable" },
  { id: 21, campus: "Main Campus", blockName: "BioTech", floor: 2, roomNumber: "BT-201", roomSizeSqFt: 800, seatingCapacity: 66, projector: true, wifi: true, deskType: "Theater" },
  // B.Arch Annex – Annexure I
  { id: 22, campus: "Annexure I", blockName: "B.Arch Annex", floor: 1, roomNumber: "BA-101", roomSizeSqFt: 920, seatingCapacity: 40, projector: true, wifi: true, deskType: "Movable" },
  { id: 23, campus: "Annexure I", blockName: "B.Arch Annex", floor: 1, roomNumber: "BA-102", roomSizeSqFt: 780, seatingCapacity: 35, projector: true, wifi: true, deskType: "Combination" },
  { id: 24, campus: "Annexure I", blockName: "B.Arch Annex", floor: 2, roomNumber: "BA-201", roomSizeSqFt: 850, seatingCapacity: 38, projector: true, wifi: true, deskType: "Seminar" },
  // Faculty of Management – Annexure I
  { id: 25, campus: "Annexure I", blockName: "Faculty of Management", floor: 1, roomNumber: "FM-101", roomSizeSqFt: 760, seatingCapacity: 60, projector: true, wifi: true, deskType: "Theater" },
  { id: 26, campus: "Annexure I", blockName: "Faculty of Management", floor: 1, roomNumber: "FM-102", roomSizeSqFt: 700, seatingCapacity: 54, projector: true, wifi: true, deskType: "Fixed" },
  { id: 27, campus: "Annexure I", blockName: "Faculty of Management", floor: 2, roomNumber: "FM-201", roomSizeSqFt: 810, seatingCapacity: 65, projector: true, wifi: true, deskType: "Combination" },
  { id: 28, campus: "Annexure I", blockName: "Faculty of Management", floor: 3, roomNumber: "FM-301", roomSizeSqFt: 640, seatingCapacity: 48, projector: false, wifi: true, deskType: "Movable" },
];

export const classroomsInitialData = rooms;

export const classroomTotals = {
  ...CLASSROOM_TOTALS,
  initialDataSetSize: rooms.length,
};

export default rooms;
