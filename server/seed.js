const mongoose = require('mongoose');
const Job = require('./models/Job');
require('dotenv').config();

// Platform search URL generators - redirect to the actual source platform
function platformLink(source, title, location) {
    const q = encodeURIComponent(title);
    const loc = encodeURIComponent(location || 'India');
    switch ((source || '').toLowerCase()) {
        case 'linkedin':
            return `https://www.linkedin.com/jobs/search/?keywords=${q}&location=${loc}`;
        case 'naukri':
            return `https://www.naukri.com/${q.replace(/%20/g, '-').toLowerCase()}-jobs-in-${loc.replace(/%20/g, '-').toLowerCase()}`;
        case 'internshala':
            return `https://internshala.com/internships/${q.replace(/%20/g, '-').toLowerCase()}-internship/`;
        case 'unstop':
            return `https://unstop.com/jobs?query=${q}`;
        case 'wellfound':
            return `https://wellfound.com/jobs?query=${q}&locations=India`;
        case 'y combinator':
            return `https://www.ycombinator.com/jobs?search=${q}`;
        case 'glassdoor':
            return `https://www.glassdoor.co.in/Job/india-jobs.htm?sc.keyword=${q}`;
        case 'indeed':
            return `https://in.indeed.com/jobs?q=${q}&l=${loc}`;
        default:
            return `https://www.linkedin.com/jobs/search/?keywords=${q}&location=India`;
    }
}

const sampleJobs = [
    // LinkedIn
    {
        title: "Software Engineer III",
        company: "Google",
        location: "Bangalore, India",
        salary_min: 3500000,
        salary_max: 6000000,
        skills: ["Java", "Python", "Distributed Systems", "GCP"],
        experience: 4,
        source: "LinkedIn"
    },
    {
        title: "Frontend Developer",
        company: "Microsoft",
        location: "Hyderabad, India",
        salary_min: 2800000,
        salary_max: 4500000,
        skills: ["React", "TypeScript", "JavaScript", "HTML", "CSS"],
        experience: 3,
        source: "LinkedIn"
    },
    {
        title: "SDE-2",
        company: "Uber",
        location: "Bangalore, India",
        salary_min: 3000000,
        salary_max: 5500000,
        skills: ["Go", "Python", "Microservices", "Kafka"],
        experience: 3,
        source: "LinkedIn"
    },
    // Wellfound
    {
        title: "Full Stack Developer",
        company: "Zeta",
        location: "Bangalore, India",
        salary_min: 1500000,
        salary_max: 2500000,
        skills: ["React", "Node.js", "Next.js", "MongoDB"],
        experience: 2,
        source: "Wellfound"
    },
    {
        title: "AI Engineer",
        company: "Krutrim AI",
        location: "Remote, India",
        salary_min: 2000000,
        salary_max: 4000000,
        skills: ["Python", "TensorFlow", "PyTorch", "Machine Learning", "LLM"],
        experience: 3,
        source: "Wellfound"
    },
    {
        title: "Backend Engineer",
        company: "Zepto",
        location: "Mumbai, India",
        salary_min: 2000000,
        salary_max: 3500000,
        skills: ["Node.js", "PostgreSQL", "Redis", "Microservices"],
        experience: 2,
        source: "Wellfound"
    },
    // Naukri
    {
        title: "Data Scientist",
        company: "TCS",
        location: "Mumbai, India",
        salary_min: 800000,
        salary_max: 1400000,
        skills: ["Python", "SQL", "Pandas", "Machine Learning", "Tableau"],
        experience: 2,
        source: "Naukri"
    },
    {
        title: "DevOps Engineer",
        company: "Infosys",
        location: "Pune, India",
        salary_min: 1200000,
        salary_max: 2200000,
        skills: ["Kubernetes", "Docker", "AWS", "CI/CD", "Terraform"],
        experience: 5,
        source: "Naukri"
    },
    {
        title: "Java Developer",
        company: "Wipro",
        location: "Bangalore, India",
        salary_min: 900000,
        salary_max: 1600000,
        skills: ["Java", "Spring Boot", "Microservices", "SQL"],
        experience: 3,
        source: "Naukri"
    },
    // Internshala
    {
        title: "SDE Intern",
        company: "Zomato",
        location: "Gurgaon, India",
        salary_min: 40000,
        salary_max: 60000,
        skills: ["C++", "Java", "Data Structures", "Algorithms"],
        experience: 0,
        source: "Internshala"
    },
    {
        title: "Web Dev Intern",
        company: "Swiggy",
        location: "Bangalore, India",
        salary_min: 30000,
        salary_max: 50000,
        skills: ["HTML", "CSS", "JavaScript", "React"],
        experience: 0,
        source: "Internshala"
    },
    {
        title: "ML Intern",
        company: "CRED",
        location: "Bangalore, India",
        salary_min: 40000,
        salary_max: 60000,
        skills: ["Python", "Machine Learning", "Pandas", "scikit-learn"],
        experience: 0,
        source: "Internshala"
    },
    // Unstop
    {
        title: "SDE-1",
        company: "Flipkart",
        location: "Bangalore, India",
        salary_min: 1400000,
        salary_max: 1800000,
        skills: ["Java", "Spring Boot", "MySQL", "Scalability"],
        experience: 1,
        source: "Unstop"
    },
    {
        title: "Product Analyst",
        company: "Amazon",
        location: "Hyderabad, India",
        salary_min: 1200000,
        salary_max: 1600000,
        skills: ["SQL", "Excel", "Tableau", "Python", "Data Analysis"],
        experience: 1,
        source: "Unstop"
    },
    // Y Combinator
    {
        title: "Founding Engineer",
        company: "Razorpay",
        location: "Bangalore, India",
        salary_min: 3000000,
        salary_max: 5000000,
        skills: ["Node.js", "Docker", "AWS", "System Design"],
        experience: 4,
        source: "Y Combinator"
    },
    {
        title: "Backend Engineer",
        company: "Meesho",
        location: "Remote, India",
        salary_min: 2500000,
        salary_max: 4500000,
        skills: ["Java", "Kafka", "Redis", "Microservices", "System Design"],
        experience: 3,
        source: "Y Combinator"
    },
    {
        title: "Frontend Engineer",
        company: "Groww",
        location: "Bangalore, India",
        salary_min: 2000000,
        salary_max: 4000000,
        skills: ["React", "TypeScript", "Next.js", "GraphQL"],
        experience: 2,
        source: "Y Combinator"
    },
    // Extra LinkedIn
    {
        title: "Cloud Architect",
        company: "Deloitte",
        location: "Pune, India",
        salary_min: 3000000,
        salary_max: 5500000,
        skills: ["AWS", "GCP", "Azure", "Kubernetes", "Terraform"],
        experience: 7,
        source: "LinkedIn"
    },
    {
        title: "Data Engineer",
        company: "PhonePe",
        location: "Bangalore, India",
        salary_min: 2200000,
        salary_max: 3800000,
        skills: ["Python", "Spark", "Kafka", "PostgreSQL", "Airflow"],
        experience: 4,
        source: "LinkedIn"
    },
    {
        title: "React Native Developer",
        company: "ShareChat",
        location: "Bangalore, India",
        salary_min: 1500000,
        salary_max: 2800000,
        skills: ["React Native", "JavaScript", "Redux", "iOS", "Android"],
        experience: 2,
        source: "Naukri"
    },
    // Indeed
    {
        title: "Systems Engineer",
        company: "Infosys",
        location: "Pune, India",
        salary_min: 400000,
        salary_max: 800000,
        skills: ["Java", "C++", "SQL", "Linux"],
        experience: 1,
        source: "Indeed"
    },
    {
        title: "Technical Support Engineer",
        company: "Zoho",
        location: "Chennai, India",
        salary_min: 500000,
        salary_max: 900000,
        skills: ["Troubleshooting", "Networking", "Linux", "Customer Support"],
        experience: 1,
        source: "Indeed"
    },
    // Glassdoor
    {
        title: "Software Engineer Intern",
        company: "Atlassian",
        location: "Bangalore, India",
        salary_min: 50000,
        salary_max: 80000,
        skills: ["Java", "React", "Algorithms", "Git"],
        experience: 0,
        source: "Glassdoor"
    },
    {
        title: "Full Stack Engineer",
        company: "Postman",
        location: "Bangalore, India",
        salary_min: 1800000,
        salary_max: 3200000,
        skills: ["Node.js", "React", "MySQL", "AWS", "API Design"],
        experience: 3,
        source: "Glassdoor"
    }
];

// Auto-generate platform redirect link based on source
const jobsWithLinks = sampleJobs.map(job => ({
    ...job,
    apply_link: platformLink(job.source, job.title, job.location)
}));

async function seedDB() {
    try {
        const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/job-aggregator';
        await mongoose.connect(MONGODB_URI);
        console.log("Connected to MongoDB for seeding...");

        await Job.deleteMany({});
        console.log(`Cleared old jobs`);

        await Job.insertMany(jobsWithLinks, { ordered: false });
        console.log(`✅ Inserted ${jobsWithLinks.length} jobs with platform redirect links.`);

    } catch (error) {
        if (error.code === 11000) {
            console.log("Some jobs skipped (duplicate index).");
        } else {
            console.error("Error seeding database:", error);
        }
    } finally {
        mongoose.connection.close();
        console.log("Database connection closed.");
    }
}

seedDB();
