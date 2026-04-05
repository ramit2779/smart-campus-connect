/**
 * Smart priority prediction for campus queries based on description text.
 * Uses keyword weights and description length to suggest Low / Medium / High.
 */

/** Keyword weight dictionary: word (lowercase) -> score contribution */
const KEYWORD_WEIGHTS = {
  urgent: 3,
  immediately: 3,
  electricity: 2,
  wifi: 2,
  exam: 3,
  water: 2,
};

/** Word count threshold above which we add extra score */
const LONG_DESCRIPTION_WORDS = 100;
/** Extra score when description exceeds word threshold */
const LONG_DESCRIPTION_BONUS = 2;

/**
 * Tokenize text into lowercased words (letters and numbers only, split on non-alphanumeric).
 * @param {string} text
 * @returns {string[]}
 */
export function tokenize(text) {
  if (typeof text !== 'string' || !text.trim()) return [];
  return text
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/[^a-z0-9]/g, ''))
    .filter(Boolean);
}

/**
 * Score description: sum of keyword weights + bonus if length > 100 words.
 * @param {string} description
 * @returns {{ score: number, wordCount: number }}
 */
export function scoreDescription(description) {
  const tokens = tokenize(description);
  const wordCount = tokens.length;
  let score = 0;
  for (const word of tokens) {
    if (KEYWORD_WEIGHTS[word] != null) {
      score += KEYWORD_WEIGHTS[word];
    }
  }
  if (wordCount > LONG_DESCRIPTION_WORDS) {
    score += LONG_DESCRIPTION_BONUS;
  }
  return { score, wordCount };
}

/**
 * Map numeric score to priority label (0-2 Low, 3-5 Medium, 6+ High).
 * @param {number} score
 * @returns {'Low'|'Medium'|'High'}
 */
export function scoreToPriority(score) {
  const n = Number(score);
  if (n <= 2) return 'Low';
  if (n <= 5) return 'Medium';
  return 'High';
}

/**
 * Get suggested priority from description text.
 * @param {string} description
 * @returns {{ score: number, priority: 'Low'|'Medium'|'High', wordCount: number }}
 */
export function suggestPriority(description) {
  const { score, wordCount } = scoreDescription(description || '');
  const priority = scoreToPriority(score);
  return { score, priority, wordCount };
}
