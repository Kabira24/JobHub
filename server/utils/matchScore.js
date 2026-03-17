/**
 * Calculates a match score between resume skills and job skills.
 * @param {string[]} resumeSkills
 * @param {string[]} jobSkills
 * @returns {number} match_score between 0 and 100
 */
function calculateMatchScore(resumeSkills, jobSkills) {
    if (!jobSkills.length) return 0;

    const normalize = (s) => s.toLowerCase().trim();
    const resumeSet = new Set(resumeSkills.map(normalize));

    const matched = jobSkills.filter(s => resumeSet.has(normalize(s))).length;

    return Math.round((matched / jobSkills.length) * 100);
}

module.exports = { calculateMatchScore };
