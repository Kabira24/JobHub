const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

/**
 * Extracts plain text from a PDF or DOCX resume file.
 * @param {string} filePath - Absolute or relative path to the file.
 * @returns {Promise<{ text: string, error: string|null }>}
 */
async function extractText(filePath) {
    // 1. Check file exists
    if (!fs.existsSync(filePath)) {
        return { text: null, error: `File not found: ${filePath}` };
    }

    const ext = path.extname(filePath).toLowerCase();

    // 2. Validate extension early
    if (!['.pdf', '.docx'].includes(ext)) {
        return { text: null, error: `Unsupported file type: "${ext}". Only .pdf and .docx are allowed.` };
    }

    try {
        const buffer = fs.readFileSync(filePath);

        if (ext === '.pdf') {
            const data = await pdfParse(buffer);
            const text = data.text.trim();
            if (!text) return { text: null, error: 'PDF appears to be empty or image-based (no extractable text).' };
            return { text, error: null };
        }

        if (ext === '.docx') {
            const result = await mammoth.extractRawText({ buffer });
            const text = result.value.trim();
            if (!text) return { text: null, error: 'DOCX appears to be empty.' };
            return { text, error: null };
        }
    } catch (err) {
        return { text: null, error: `Failed to parse file: ${err.message}` };
    }
}

module.exports = { extractText };
