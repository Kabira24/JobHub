const express = require('express');
const multer = require('multer');
const path = require('path');

const router = express.Router();

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => {
        const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        cb(null, `${unique}${path.extname(file.originalname)}`);
    }
});

const fileFilter = (req, file, cb) => {
    const allowed = [
        'application/pdf',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    if (allowed.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only PDF and DOCX files are allowed.'), false);
    }
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });
const { extractText } = require('../utils/extractText');

// Expanded skill list covering frontend, backend, data science, devops, design, etc.
const KNOWN_SKILLS = [
    // Languages
    'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin',
    'PHP', 'Scala', 'R', 'Dart', 'Bash', 'Shell', 'Perl', 'MATLAB', 'C',
    // Frontend
    'React', 'Vue.js', 'Angular', 'Next.js', 'Nuxt.js', 'Svelte', 'jQuery',
    'HTML', 'CSS', 'Tailwind', 'SCSS', 'Bootstrap', 'Webpack', 'Vite', 'Framer Motion',
    // Backend / APIs
    'Node.js', 'Express', 'FastAPI', 'Django', 'Flask', 'Spring Boot', 'Laravel', 'NestJS',
    'GraphQL', 'REST', 'gRPC', 'WebSockets', 'Microservices', 'Spring', 'Ruby on Rails',
    // Databases
    'MongoDB', 'MySQL', 'PostgreSQL', 'SQLite', 'Redis', 'Elasticsearch', 'DynamoDB', 'Cassandra',
    'Firebase', 'Supabase', 'SQL', 'NoSQL', 'Prisma', 'Sequelize', 'Mongoose',
    // Cloud & DevOps
    'AWS', 'GCP', 'Azure', 'Docker', 'Kubernetes', 'Terraform', 'Ansible', 'Jenkins',
    'CI/CD', 'GitHub Actions', 'Linux', 'Nginx', 'Apache', 'Vercel', 'Netlify',
    'Heroku', 'DigitalOcean', 'CloudFormation', 'Lambda', 'EC2', 'S3',
    // Data & ML
    'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Keras', 'scikit-learn',
    'Pandas', 'NumPy', 'Spark', 'Hadoop', 'Tableau', 'Power BI', 'Data Analysis',
    'NLP', 'Computer Vision', 'LLM', 'OpenAI', 'Hugging Face',
    // Mobile
    'React Native', 'Flutter', 'Android', 'iOS', 'Expo',
    // Design & Product
    'Figma', 'Adobe XD', 'Sketch', 'UI/UX', 'Prototyping', 'User Research',
    // Other
    'Git', 'GitHub', 'Agile', 'Scrum', 'Jira', 'System Design', 'Algorithms',
    'Data Structures', 'Scalability', 'Kafka', 'RabbitMQ', 'Cybersecurity',
    'Blockchain', 'Smart Contracts', 'Solidity', 'Web3'
];

function extractSkills(text) {
    if (!text) return [];
    const textLower = text.toLowerCase();
    return KNOWN_SKILLS.filter(skill => textLower.includes(skill.toLowerCase()));
}

function extractExperience(text) {
    if (!text) return null;

    // 1. Explicit years of experience match
    const patterns = [
        /(\d+)\+?\s*(?:years?|yrs?)\s+(?:of\s+)?experience/i,
        /experience\s+(?:of\s+)?(\d+)\+?\s*(?:years?|yrs?)/i,
        /(\d+)\s*(?:-|to)\s*\d+\s*(?:years?|yrs?)/i
    ];
    for (const pattern of patterns) {
        const match = text.match(pattern);
        if (match) return parseInt(match[1], 10);
    }

    // 2. Fresher/Student detection
    const textLower = text.toLowerCase();
    const fresherKeywords = [
        'fresher', 'student', 'btech', 'b.tech', 'bachelor of technology',
        'bca', 'mca', 'b.sc', 'internship', 'entry level', 'graduating'
    ];

    // Check if the resume explicitly mentions being a student or applying for an intern
    if (fresherKeywords.some(keyword => textLower.includes(keyword))) {
        // Only classify as fresher if we also see recent grad years or explicit fresher words
        const recentYearMatch = textLower.match(/202[45678]/);
        if (textLower.includes('fresher') || textLower.includes('intern') || recentYearMatch) {
            return 0;
        }
    }

    return null; // not found — don't apply experience filter
}

// POST /api/resume/upload
router.post('/upload', upload.single('resume'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: 'No file uploaded.' });
    }

    try {
        const { text, error } = await extractText(req.file.path);

        if (error) {
            return res.status(422).json({ success: false, message: error });
        }

        const extractedSkills = extractSkills(text);
        const extractedExperience = extractExperience(text);

        res.status(201).json({
            success: true,
            message: 'Resume uploaded and parsed successfully.',
            skills: extractedSkills,
            experience: extractedExperience,   // null = not found → don't filter by experience
            filePath: req.file.path
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Internal server error processing resume.' });
    }
});

router.use((err, req, res, next) => {
    res.status(400).json({ success: false, message: err.message });
});

module.exports = router;
