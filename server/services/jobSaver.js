const Job = require('../models/Job');

/**
 * Maps a raw Adzuna API result to our Job schema shape.
 * @param {Object} raw - Single job result from Adzuna API
 * @returns {Object}
 */
function mapJob(raw) {
    return {
        title: raw.title,
        company: raw.company?.display_name ?? 'Unknown',
        location: raw.location?.display_name ?? 'Remote',
        apply_link: raw.redirect_url,
        salary_min: raw.salary_min ?? null,
        salary_max: raw.salary_max ?? null,
        source: 'adzuna'
    };
}

/**
 * Saves an array of raw API jobs to MongoDB.
 * Skips duplicates based on apply_link.
 * @param {Array} rawJobs - Raw results from fetchJobs()
 * @returns {Promise<{ saved: number, skipped: number }>}
 */
async function saveJobs(rawJobs) {
    let saved = 0;
    let skipped = 0;

    for (const raw of rawJobs) {
        const mapped = mapJob(raw);

        const exists = await Job.exists({
            title: mapped.title,
            company: mapped.company,
            location: mapped.location
        });

        if (exists) {
            skipped++;
            continue;
        }

        await Job.create(mapped);
        saved++;
    }

    return { saved, skipped };
}

module.exports = { saveJobs };
