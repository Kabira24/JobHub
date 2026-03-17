/**
 * Generates a human-readable explanation of why a job matches a resume.
 * @param {string[]} resumeSkills
 * @param {string[]} jobSkills
 * @returns {string}
 */
function generateMatchExplanation(resumeSkills, jobSkills) {
    if (!resumeSkills.length || !jobSkills.length) {
        return 'No skill data available to determine a match.';
    }

    const normalize = (s) => s.toLowerCase().trim();
    const resumeSet = new Set(resumeSkills.map(normalize));
    const matches = jobSkills.filter(s => resumeSet.has(normalize(s)));

    if (matches.length === 0) {
        return 'No overlapping skills found between your resume and this job.';
    }

    if (matches.length === 1) {
        return `This job matches because both require ${matches[0]}.`;
    }

    const last = matches[matches.length - 1];
    const rest = matches.slice(0, -1).join(', ');
    return `This job matches because both require ${rest} and ${last}.`;
}

module.exports = { generateMatchExplanation };
