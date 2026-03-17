const RESUME_EXTRACT_PROMPT = `You are a resume parser. Extract the following from the resume text and return ONLY valid JSON — no explanation, no markdown.

{
  "role": "most recent or primary job title",
  "skills": ["list of professional skills"],
  "years_of_experience": number or null,
  "technologies": ["list of tools, languages, frameworks"]
}

Rules:
- If a field is unclear, use null for scalars or [] for arrays.
- years_of_experience must be a number (integer), not a string.
- Do not invent data. Only extract what is explicitly stated.

Resume text:
"""
{{RESUME_TEXT}}
"""`;

/**
 * Builds the final prompt with resume text injected.
 * @param {string} resumeText - Plain text extracted from a resume file.
 * @returns {string} - Ready-to-send prompt.
 */
function buildResumePrompt(resumeText) {
    return RESUME_EXTRACT_PROMPT.replace('{{RESUME_TEXT}}', resumeText);
}

module.exports = { RESUME_EXTRACT_PROMPT, buildResumePrompt };
