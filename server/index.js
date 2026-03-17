const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const compression = require('compression');
const fs = require('fs');
const connectDB = require('./config/db');
require('dotenv').config();

// Ensure required directories exist
fs.mkdirSync('uploads', { recursive: true });

// Connect to Database
connectDB();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(compression());
app.use(cors({
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Routes
app.get('/', (req, res) => {
    res.send('Job Aggregator API is running...');
});

app.get('/health', (req, res) => {
    res.send('server running');
});

// Import and use routes
const jobRoutes = require('./routes/jobs');
const resumeRoutes = require('./routes/resume');
const { initCron } = require('./utils/cron');

app.use('/api/jobs', jobRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/upload-resume', resumeRoutes); // alias: POST /upload-resume

// Start scheduled tasks
initCron();

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
