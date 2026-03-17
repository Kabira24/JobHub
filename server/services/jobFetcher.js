const axios = require('axios');

const BASE_URL = 'https://api.adzuna.com/v1/api/jobs';

/**
 * Fetches job listings from the Adzuna API.
 * @param {Object} options
 * @param {string} options.country  - Country code e.g. 'us', 'gb'
 * @param {string} options.query    - Search keyword e.g. 'frontend developer'
 * @param {number} options.page     - Page number (default 1)
 * @param {number} options.perPage  - Results per page (default 20)
 * @returns {Promise<Array>} - Raw job results array from the API
 */
async function fetchJobs({ country = 'us', query = 'developer', page = 1, perPage = 20 } = {}) {
    const { data } = await axios.get(`${BASE_URL}/${country}/search/${page}`, {
        params: {
            app_id: process.env.ADZUNA_APP_ID,
            app_key: process.env.ADZUNA_APP_KEY,
            what: query,
            results_per_page: perPage,
        }
    });

    return data.results ?? [];
}

module.exports = { fetchJobs };
