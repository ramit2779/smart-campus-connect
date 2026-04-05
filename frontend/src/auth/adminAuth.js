import bcrypt from "bcryptjs";

// Pre-hashed password (no raw password stored). Single shared hash for all allowed admins.
const ADMIN_PASSWORD_HASH =
  "$2b$10$YALGPgdZRhgnH9s.9loHkuj20xnkNCFoLjKuK99AhuZbxDJaSGfdq";

const ALLOWED_ADMINS = [
  { name: "Jashanveer Mandhan", email: "jm5794@srmist.edu.in", role: "admin" },
  { name: "Ramit", email: "rs7887@srmist.edu.in", role: "admin" },
];

/**
 * Validates admin login: email must be in allowed list and password must match.
 * @param {string} email - Admin email (case-sensitive match)
 * @param {string} plainPassword - Password entered by user (compared via bcrypt, not stored)
 * @returns {Promise<{ valid: true, user: object } | { valid: false }>}
 */
export async function validateAdmin(email, plainPassword) {
  if (!email || typeof plainPassword !== "string") {
    return { valid: false };
  }

  const admin = ALLOWED_ADMINS.find(
    (a) => a.email.trim().toLowerCase() === email.trim().toLowerCase()
  );
  if (!admin) {
    return { valid: false };
  }

  const match = await bcrypt.compare(plainPassword, ADMIN_PASSWORD_HASH);
  if (!match) {
    return { valid: false };
  }

  return {
    valid: true,
    user: {
      name: admin.name,
      email: admin.email,
      role: "admin",
    },
  };
}
