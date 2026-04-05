/**
 * Team matching intelligence module.
 * Skill similarity = intersection / total unique skills (Jaccard).
 * Returns top N best matches with score.
 */

/**
 * Normalize skill strings for comparison (lowercase, trim).
 * @param {string[]} skills
 * @returns {string[]}
 */
function normalizeSkills(skills) {
  if (!Array.isArray(skills)) return [];
  return skills.map((s) => String(s).trim().toLowerCase()).filter(Boolean);
}

/**
 * Jaccard similarity: |A ∩ B| / |A ∪ B|.
 * Returns a number in [0, 1]. Returns 0 if both sets are empty.
 * @param {string[]} userSkills - Normalized user skill list
 * @param {string[]} candidateSkills - Normalized candidate skill list
 * @returns {{ score: number, intersection: string[] }}
 */
export function skillSimilarity(userSkills, candidateSkills) {
  const a = new Set(normalizeSkills(userSkills));
  const b = new Set(normalizeSkills(candidateSkills));
  const intersection = [...a].filter((s) => b.has(s));
  const union = new Set([...a, ...b]);
  const score = union.size === 0 ? 0 : intersection.length / union.size;
  return { score, intersection };
}

/**
 * Returns top N students by skill similarity (intersection / union).
 * @param {string[]} userSkills - User's skills (comma-separated string or array)
 * @param {Array<{ id: any, name: string, department?: string, skills: string[] }>} students - Available students
 * @param {number} [limit=3] - Max number of matches to return
 * @returns {Array<{ student: object, score: number, matchScorePercent: number, matchingSkills: string[] }>}
 */
export function getTopMatches(userSkills, students, limit = 3) {
  const normalizedUser = Array.isArray(userSkills)
    ? normalizeSkills(userSkills)
    : normalizeSkills(String(userSkills).split(','));

  if (normalizedUser.length === 0 || !Array.isArray(students) || students.length === 0) {
    return [];
  }

  const scored = students.map((student) => {
    const { score, intersection } = skillSimilarity(normalizedUser, student.skills || []);
    return {
      student,
      score,
      matchScorePercent: Math.round(score * 100),
      matchingSkills: intersection,
    };
  });

  return scored
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
