/**
 * AI scoring for team compatibility: user skills vs team required skills.
 * Compatibility = (commonSkills / requiredSkills) * 100, with optional boost
 * for users who participated in similar teams.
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
 * Compute compatibility between user skills and a team's required skills.
 * MatchingScore = (commonSkills / requiredSkills.length) * 100.
 * Optionally boost if user participated in similar teams (overlapping required skills).
 *
 * @param {string[]} userSkills - User's skills (array or comma-separated string)
 * @param {{ requiredSkills: string[] }} team - Team object with requiredSkills
 * @param {{ participatedTeamSkills?: string[][] }} [options] - Optional. participatedTeamSkills = array of requiredSkills arrays from teams user joined (for boost)
 * @returns {{ compatibilityPercent: number, commonSkills: string[], boosted: boolean }}
 */
export function computeCompatibility(userSkills, team, options = {}) {
  const user = normalizeSkills(Array.isArray(userSkills) ? userSkills : String(userSkills || '').split(',').map((s) => s.trim()));
  const required = normalizeSkills(team?.requiredSkills || []);
  const common = required.filter((r) => user.includes(r));
  const requiredCount = required.length;
  const baseScore = requiredCount === 0 ? 0 : (common.length / requiredCount) * 100;
  let compatibilityPercent = Math.round(Math.min(100, baseScore));
  let boosted = false;

  const participatedTeamSkills = options.participatedTeamSkills || [];
  if (participatedTeamSkills.length > 0 && required.length > 0) {
    const requiredSet = new Set(required);
    const overlapWithJoined = participatedTeamSkills.some((joinedSkills) => {
      const joined = normalizeSkills(joinedSkills);
      return joined.some((s) => requiredSet.has(s));
    });
    if (overlapWithJoined) {
      compatibilityPercent = Math.min(100, compatibilityPercent + 10);
      boosted = true;
    }
  }

  return {
    compatibilityPercent,
    commonSkills: common,
    boosted,
  };
}

/**
 * Score and sort teams by compatibility (highest first).
 * Attaches compatibilityPercent and commonSkills to each team.
 *
 * @param {string[]} userSkills - User's skills
 * @param {Array<{ requiredSkills: string[], [key: string]: any }>} teams - List of teams with requiredSkills
 * @param {{ participatedTeamSkills?: string[][] }} [options] - Optional boost data
 * @returns {Array<{ ...team, compatibilityPercent: number, commonSkills: string[], compatibilityBoosted: boolean }>}
 */
export function sortTeamsByCompatibility(userSkills, teams, options = {}) {
  if (!Array.isArray(teams) || teams.length === 0) return [];
  const scored = teams.map((team) => {
    const { compatibilityPercent, commonSkills, boosted } = computeCompatibility(userSkills, team, options);
    return { ...team, compatibilityPercent, commonSkills, compatibilityBoosted: boosted };
  });
  return scored.sort((a, b) => (b.compatibilityPercent ?? 0) - (a.compatibilityPercent ?? 0));
}
