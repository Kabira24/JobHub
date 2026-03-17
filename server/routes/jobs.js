const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const { calculateMatchScore } = require('../utils/matchScore');

// GET /api/jobs?country=India&skills=React,Node.js&experience=3
router.get('/', async (req, res) => {
    try {
        const conditions = [];

        // Country/location filter
        if (req.query.country) {
            conditions.push({ location: new RegExp(req.query.country, 'i') });
        }

        // Remote filter
        if (req.query.remote === 'true') {
            conditions.push({ location: /remote/i });
        }

        // Manual Experience Dropdown Filter
        if (req.query.exp_filter && req.query.exp_filter !== 'all') {
            const expFilter = req.query.exp_filter;
            if (expFilter === 'in_college') {
                conditions.push({
                    $or: [
                        { title: /intern|student|fresher/i },
                        { experience: 0 }
                    ]
                });
            } else if (expFilter === 'fresher') {
                conditions.push({
                    $or: [
                        { experience: 0 },
                        { experience: { $lte: 1 } },
                        { experience: null },
                        { experience: { $exists: false } }
                    ]
                });
            } else if (expFilter === '1_plus') {
                conditions.push({ experience: { $gte: 1 } });
            } else if (expFilter === '2_plus') {
                conditions.push({ experience: { $gte: 2 } });
            } else if (expFilter === '3_plus') {
                conditions.push({ experience: { $gte: 3 } });
            } else if (expFilter === '5_plus') {
                conditions.push({ experience: { $gte: 5 } });
            }
        }
        // AI Extracted Experience Filter (fallback)
        else if (req.query.experience !== undefined && req.query.experience !== 'null') {
            const exp = parseInt(req.query.experience, 10);
            if (!isNaN(exp) && exp >= 0) {
                // Give a +1 year buffer so we don't over-filter
                conditions.push({
                    $or: [
                        { experience: { $lte: exp + 1 } },
                        { experience: { $exists: false } },
                        { experience: null }
                    ]
                });
            }
        }

        const query = conditions.length > 0 ? { $and: conditions } : {};

        // Parse resume skills from query param (comma-separated)
        const resumeSkills = req.query.skills
            ? req.query.skills.split(',').map(s => s.trim()).filter(Boolean)
            : [];

        // Fetch all matching jobs (no DB-level limit so we can sort by score in JS)
        const jobs = await Job.find(query).lean();

        // Attach match_score to each job
        const scored = jobs.map(job => ({
            ...job,
            match_score: calculateMatchScore(resumeSkills, job.skills ?? [])
        }));

        // Sort: by match_score desc, then salary_max desc
        scored.sort((a, b) =>
            b.match_score - a.match_score || (b.salary_max ?? 0) - (a.salary_max ?? 0)
        );

        res.json(scored.slice(0, 50));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
