/**
 * Secure student dataset access. Data is stored AES-encrypted and only decrypted
 * when requested (e.g. by AdminPanel). Dataset is not exposed globally.
 */
import CryptoJS from "crypto-js";
import studentsEncrypted from "../data/students.encrypted.json";

const SECRET_KEY = "CampusLinkStudentDataKey2026";

/**
 * Decrypt and return the student dataset. Only call from admin context (e.g. AdminPanel).
 * @returns {Array<{ id: number, name: string, regNo: string, year: number, department: string, email: string, cgpa: number, attendance: number }>}
 */
export function getDecryptedStudents() {
  const decrypted = CryptoJS.AES.decrypt(studentsEncrypted.encrypted, SECRET_KEY);
  const str = decrypted.toString(CryptoJS.enc.Utf8);
  if (!str) {
    throw new Error("SecureData: decryption failed");
  }
  return JSON.parse(str);
}
