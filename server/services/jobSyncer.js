const { fetchJobs } = require('./jobFetcher');
const { saveJobs } = require('./jobSaver');

/**
 * Orchestrates fetching and storing jobs in one call.
 * @param {Object} options - Same options accepted by fetchJobs()
 * @returns {Promise<{ saved: number, skipped: number }>}
 */
async function syncJobs(options = {}) {
    const rawJobs = await fetchJobs(options);
    const result = await saveJobs(rawJobs);
    console.log(`Job sync complete — saved: ${result.saved}, skipped: ${result.skipped}`);
    return result;
}

module.exports = { syncJobs };
