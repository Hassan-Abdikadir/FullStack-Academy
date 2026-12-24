/**
 * 🌱 STANDALONE INSTRUCTOR SEED SCRIPT
 */

import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: "../../.env" });

const instructorSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        title: { type: String, required: true },
        bio: { type: String, required: true },
        image: { type: String, required: true },
        department: { type: String, required: true },
        specialtyIcon: { type: String, default: "Code" },
        students: { type: String, default: "0" },
        coursesCount: { type: String, default: "0" },
        rating: { type: String, default: "0.0" },
        skills: [{ type: String }],
    },
    { timestamps: true }
);

const Instructor = mongoose.model("Instructor", instructorSchema);

const instructorsData = [
    {
        name: 'Hassan Abdikadir',
        title: 'Senior Full Stack Engineer',
        bio: 'Tech lead with 10+ years shaping scalable architectures for enterprise solutions. Master of modern React ecosystems.',
        image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=800&q=80',
        specialtyIcon: 'Code',
        department: 'Software Engineering',
        students: '14,250',
        coursesCount: '12',
        rating: '4.9',
        skills: ['React', 'Node.js', 'System Design']
    },
    {
        name: 'Mohamoud Ahmed',
        title: 'Principal Data Scientist',
        bio: 'Pioneering AI strategies for top-tier companies. Specializes in predictive modeling and Deep Learning neural networks.',
        image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=800&q=80',
        specialtyIcon: 'Terminal',
        department: 'Data & AI',
        students: '22,400',
        coursesCount: '8',
        rating: '5.0',
        skills: ['Python', 'TensorFlow', 'LLMs']
    },
    {
        name: 'Aisha Jama',
        title: 'Cybersecurity Architect',
        bio: 'Defending digital borders. Ethical hacker with prestigious global certifications and advanced network protection skills.',
        image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&q=80',
        specialtyIcon: 'Shield',
        department: 'Cybersecurity',
        students: '8,340',
        coursesCount: '5',
        rating: '4.8',
        skills: ['Ethical Hacking', 'Pen Testing', 'AWS Security']
    },
    {
        name: 'Abdirahman Ali',
        title: 'Cloud Infrastructure Lead',
        bio: 'Distinguished cloud architect specializing in high-availability distributed systems, Kubernetes, and seamless serverless migrations.',
        image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80',
        specialtyIcon: 'Globe',
        department: 'Cloud Computing',
        students: '11,200',
        coursesCount: '10',
        rating: '4.9',
        skills: ['AWS', 'Kubernetes', 'DevOps']
    },
    {
        name: 'Khadija Omar',
        title: 'Senior UX/UI Engineer',
        bio: 'Blending behavioral psychology with pixel-perfect design. Creator of award-winning digital experiences worldwide.',
        image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=800&q=80',
        specialtyIcon: 'Award',
        department: 'Design & UI',
        students: '19,800',
        coursesCount: '14',
        rating: '4.9',
        skills: ['Figma', 'Prototyping', 'User Research']
    },
    {
        name: 'Saamir Yusuf',
        title: 'Mobile App Architect',
        bio: 'Defining the gold standard for cross-platform mobile apps. Expert in React Native, Swift, and performance optimization.',
        image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=800&q=80',
        specialtyIcon: 'Zap',
        department: 'Mobile Dev',
        students: '15,150',
        coursesCount: '9',
        rating: '4.8',
        skills: ['React Native', 'Swift', 'Kotlin']
    },
];

const MONGO_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/E-Learning-System";

async function main() {
    console.log("\n🌱  FullStack Academy — Instructor Seeder");
    console.log("━".repeat(50));
    
    await mongoose.connect(MONGO_URI);
    console.log("✅  MongoDB connected\n");

    const { deletedCount } = await Instructor.deleteMany({});
    console.log(`🗑️   Removed ${deletedCount} old instructors`);

    const inserted = await Instructor.insertMany(instructorsData);
    console.log(`✅  Inserted ${inserted.length} Somali instructors (Real Professional Photos) successfully!`);

    await mongoose.disconnect();
    process.exit(0);
}

main().catch((err) => {
    console.error("❌  Seed failed:", err.message);
    process.exit(1);
});
