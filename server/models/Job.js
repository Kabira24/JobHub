const mongoose = require('mongoose');

const JobSchema = new mongoose.Schema({
    title: { type: String, required: true },
    company: { type: String, required: true },
    location: { type: String, required: true },
    salary_min: { type: Number },
    salary_max: { type: Number },
    skills: { type: [String], default: [] },
    experience: { type: Number }, // in years
    apply_link: { type: String, required: true },
    source: { type: String },
    created_at: { type: Date, default: Date.now }
});

// Unique index to prevent duplicate jobs
JobSchema.index({ title: 1, company: 1, location: 1 }, { unique: true });

// Optimize query performance for main filters
JobSchema.index({ location: 1 });
JobSchema.index({ experience: 1 });

module.exports = mongoose.model('Job', JobSchema);
