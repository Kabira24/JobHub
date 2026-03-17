const cron = require('node-cron');
const { syncJobs } = require('../services/jobSyncer');

/**
 * Initializes a cron job to sync jobs every hour.
 * Schedule: 0 * * * * (At minute 0 of every hour)
 */
function initCron() {
    console.log('Initializing Job Sync Cron (Every 1 hour)...');

    cron.schedule('0 * * * *', async () => {
        console.log(`[${new Date().toISOString()}] Starting scheduled job sync...`);
        try {
            await syncJobs({ query: 'software engineer', country: 'us', perPage: 50 });
        } catch (err) {
            console.error('Scheduled job sync failed:', err.message);
        }
    });
}

module.exports = { initCron };
