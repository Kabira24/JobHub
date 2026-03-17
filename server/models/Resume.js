const mongoose = require('mongoose');

const ResumeSchema = new mongoose.Schema({
    filename: { type: String, required: true },
    parsed_role: { type: String },
    skills: { type: [String], default: [] },
    experience: { type: Number }, // in years
    created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Resume', ResumeSchema);
